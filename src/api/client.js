const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8000/api';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/$/, '');

export const AUTH_STORAGE_KEY = 'jeevan-auth';

export class ApiError extends Error {
  constructor(message, { status, data, code } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.code = code;
  }
}

export const getStoredAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
};

export const setStoredAuth = (auth) => {
  if (!auth) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
};

export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getAccessToken = () => getStoredAuth()?.access || '';
export const getRefreshToken = () => getStoredAuth()?.refresh || '';

const buildUrl = (path, query) => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  return url.toString();
};

const parseResponse = async (response) => {
  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }

  return response.text();
};

const getErrorMessage = (data, fallback) => {
  if (!data) return fallback;
  if (typeof data === 'string') return data || fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data.error === 'string') return data.error;

  const firstFieldError = Object.values(data).flat().find(Boolean);
  return typeof firstFieldError === 'string' ? firstFieldError : fallback;
};

export const getFriendlyErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;

  if (!navigator.onLine) {
    return 'You seem to be offline. Please check your connection and try again.';
  }

  if (error.name === 'AbortError') {
    return 'The request was cancelled.';
  }

  if (error.message === 'Failed to fetch' || error.code === 'NETWORK_ERROR') {
    return 'We could not reach the server. Please check your connection and try again.';
  }

  if (error.status >= 500) {
    return 'The server is having trouble right now. Please try again in a moment.';
  }

  if (error.status === 401) {
    return 'Please sign in again to continue.';
  }

  if (error.status === 403) {
    return 'You do not have permission to do that.';
  }

  if (error.status === 404) {
    return 'We could not find that item. Please refresh and try again.';
  }

  return error.message || fallback;
};

const delay = (ms) => new Promise((resolve) => {
  window.setTimeout(resolve, ms);
});

const shouldRetryRequest = (error) => {
  if (error.name === 'AbortError') return false;
  if (error.code === 'NETWORK_ERROR') return true;
  if (!error.status) return true;
  return error.status === 408 || error.status === 429 || error.status >= 500;
};

export const withRetry = async (
  task,
  { retries = 1, retryDelay = 250, shouldRetry = shouldRetryRequest } = {},
) => {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await task({ attempt });
    } catch (error) {
      lastError = error;
      if (attempt >= retries || !shouldRetry(error)) break;
      await delay(retryDelay * 2 ** attempt);
    }
  }

  throw lastError;
};

export const apiRequest = async (
  path,
  {
    method = 'GET',
    query,
    body,
    headers,
    signal,
    errorMessage = 'Request failed',
    retries = method === 'GET' ? 1 : 0,
  } = {},
) => {
  return withRetry(async () => {
    const token = getAccessToken();
    let response;

    try {
      response = await fetch(buildUrl(path, query), {
        method,
        signal,
        headers: {
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new ApiError('Network request failed', { code: 'NETWORK_ERROR' });
    }

    const data = await parseResponse(response);

    if (!response.ok) {
      throw new ApiError(getErrorMessage(data, errorMessage), {
        status: response.status,
        data,
      });
    }

    return data;
  }, { retries });
};

export const parseApiError = async (response, fallback = 'Request failed') => {
  const data = await parseResponse(response).catch(() => null);
  return getErrorMessage(data, fallback);
};

export const apiFetch = (path, options = {}) => {
  const token = getAccessToken();
  return fetch(buildUrl(path, options.query), {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
};

export const getApiOrigin = () => API_BASE_URL.replace(/\/api$/, '');
