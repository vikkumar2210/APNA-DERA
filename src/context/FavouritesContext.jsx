import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/apiClient';
import { useAuth } from './AuthContext';

const FavouritesContext = createContext(null);
const STORAGE_KEY = 'apna-dera-favourites';

export function FavouritesProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [favouriteIds, setFavouriteIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [authNotice, setAuthNotice] = useState('');

  // Synchronize saved favourites from backend when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    apiRequest('/api/saved-rooms')
      .then((data) => {
        if (!active) return;
        const serverIds = (data.savedRooms || []).map((item) => item.roomId);
        setFavouriteIds(serverIds);
      })
      .catch(() => {
        // leave current state if unreachable
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favouriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favouriteIds]);

  const toggleFavourite = useCallback(
    async (roomId) => {
      setAuthNotice('');
      const currentlySaved = favouriteIds.includes(roomId);

      // Optimistic local update for responsive UI
      if (isAuthenticated) {
        try {
          if (currentlySaved) {
            await apiRequest(`/api/saved-rooms/${roomId}`, { method: 'DELETE' });
            setFavouriteIds((prev) => prev.filter((id) => id !== roomId));
          } else {
            await apiRequest('/api/saved-rooms', {
              method: 'POST',
              body: JSON.stringify({ roomId }),
            });
            setFavouriteIds((prev) => (prev.includes(roomId) ? prev : [...prev, roomId]));
          }
          return { synced: true, requiresLogin: false };
        } catch {
          return { synced: false, requiresLogin: false };
        }
      }

      // Guest preview: preserve local bookmark UX while noting login sync requirement
      setFavouriteIds((prev) =>
        prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
      );
      setAuthNotice('Sign in to permanently save & synchronize favourites across devices.');
      return { synced: false, requiresLogin: true };
    },
    [favouriteIds, isAuthenticated]
  );

  const isFavourite = useCallback(
    (roomId) => favouriteIds.includes(roomId),
    [favouriteIds]
  );

  return (
    <FavouritesContext.Provider
      value={{ favouriteIds, toggleFavourite, isFavourite, authNotice }}
    >
      {children}
    </FavouritesContext.Provider>
  );
}

export function useFavourites() {
  const ctx = useContext(FavouritesContext);
  if (!ctx) {
    throw new Error('useFavourites must be used within a FavouritesProvider');
  }
  return ctx;
}
