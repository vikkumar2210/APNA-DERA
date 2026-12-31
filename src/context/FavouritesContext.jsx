import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const FavouritesContext = createContext(null);
const STORAGE_KEY = 'apna-dera-favourites';

export function FavouritesProvider({ children }) {
  const [favouriteIds, setFavouriteIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favouriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favouriteIds]);

  const toggleFavourite = useCallback((roomId) => {
    setFavouriteIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  }, []);

  const isFavourite = useCallback(
    (roomId) => favouriteIds.includes(roomId),
    [favouriteIds]
  );

  return (
    <FavouritesContext.Provider
      value={{ favouriteIds, toggleFavourite, isFavourite }}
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
