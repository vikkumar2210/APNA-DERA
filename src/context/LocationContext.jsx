import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_CITY, findLocalityByName } from '../data/localities';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [city] = useState(DEFAULT_CITY.label);
  const [selectedLocality, setSelectedLocality] = useState(() => {
    try {
      const savedName = window.localStorage.getItem('apna-dera-locality');
      return savedName ? findLocalityByName(savedName) : null;
    } catch {
      return null;
    }
  });

  // Real browser Geolocation coordinates ONLY (null until user grants permission)
  const [userLocation, setUserLocation] = useState(null);
  const [permissionState, setPermissionState] = useState('idle'); // idle | requesting | granted | denied | unsupported | error
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    try {
      if (selectedLocality) {
        window.localStorage.setItem('apna-dera-locality', selectedLocality.name);
      } else {
        window.localStorage.removeItem('apna-dera-locality');
      }
    } catch {
      // ignore storage errors
    }
  }, [selectedLocality]);

  const selectLocality = useCallback((localityOrName) => {
    if (!localityOrName) {
      setSelectedLocality(null);
      return;
    }
    const loc =
      typeof localityOrName === 'string'
        ? findLocalityByName(localityOrName)
        : localityOrName;
    setSelectedLocality(loc);
  }, []);

  const clearLocation = useCallback(() => {
    setSelectedLocality(null);
    setUserLocation(null);
    setPermissionState('idle');
    setLocationError('');
  }, []);

  const requestCurrentLocation = useCallback(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setPermissionState('unsupported');
      setLocationError(
        'Your browser does not support Geolocation. Please select a Patna locality manually.'
      );
      return;
    }

    setPermissionState('requesting');
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setPermissionState('granted');
        setLocationError('');
      },
      (error) => {
        setUserLocation(null);
        if (error.code === error.PERMISSION_DENIED) {
          setPermissionState('denied');
          setLocationError(
            'Location permission was denied. You can allow location in your browser settings or pick a Patna locality manually below.'
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setPermissionState('error');
          setLocationError(
            'Your current location could not be determined right now. Please choose a Patna locality manually.'
          );
        } else if (error.code === error.TIMEOUT) {
          setPermissionState('error');
          setLocationError(
            'Location request timed out. Please try again or pick a Patna locality manually.'
          );
        } else {
          setPermissionState('error');
          setLocationError(
            'Unable to access location. Please select a Patna locality manually.'
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  return (
    <LocationContext.Provider
      value={{
        city,
        selectedLocality,
        userLocation,
        permissionState,
        locationError,
        selectLocality,
        clearLocation,
        requestCurrentLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return ctx;
}
