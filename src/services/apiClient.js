/**
 * APNA DERA — API Client (Step 04)
 * ------------------------------------------------------------------------
 * Stores short-lived JWT access token strictly in memory (not localStorage)
 * and sends HTTP-only refresh cookies with `credentials: 'include'`.
 */

const API_BASE = import.meta.env?.VITE_API_BASE_URL || '';

let inMemoryAccessToken = null;
let refreshInFlight = null;

export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function buildApiUrl(path) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE}${path}`;
}

export class ApiError extends Error {
  constructor(message, status = 0, data = null, isOffline = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.isOffline = isOffline;
  }
}

async function attemptTokenRefresh() {
  if (!refreshInFlight) {
    refreshInFlight = fetch(buildApiUrl('/api/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) {
          setAccessToken(null);
          return null;
        }
        const data = await res.json();
        setAccessToken(data.accessToken);
        return data;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export async function apiRequest(path, options = {}, retryOn401 = true) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (inMemoryAccessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }

  let response;
  try {
    response = await fetch(buildApiUrl(path), {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      'Unable to reach the APNA DERA backend server. Start it with "cd server && npm start" or configure VITE_API_BASE_URL.',
      0,
      null,
      true
    );
  }

  if (response.status === 401 && retryOn401 && !path.includes('/api/auth/refresh') && !path.includes('/api/auth/login')) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed?.accessToken) {
      return apiRequest(path, options, false);
    }
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      data?.error || `Request failed (${response.status})`,
      response.status,
      data,
      false
    );
  }
  return data;
}
