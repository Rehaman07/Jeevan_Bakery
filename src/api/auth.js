import {
  apiRequest,
  getRefreshToken,
  setStoredAuth,
} from './client';

const storeAuthResponse = (data) => {
  const auth = {
    access: data.access,
    refresh: data.refresh,
    user: data.user,
  };
  setStoredAuth(auth);
  return auth;
};

export const login = async ({ username, password }) => {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: { username, password },
    errorMessage: 'Login failed',
  });

  return storeAuthResponse(data);
};

export const register = async (payload) => {
  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: {
      ...payload,
      role: 'customer',
    },
    errorMessage: 'Registration failed',
  });

  return storeAuthResponse(data);
};

export const fetchMe = async () => {
  return apiRequest('/auth/me', {
    errorMessage: 'Unable to load your account',
  });
};

export const refreshAccessToken = async () => {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error('No refresh token available');

  const data = await apiRequest('/auth/refresh', {
    method: 'POST',
    headers: {},
    body: { refresh },
    errorMessage: 'Session expired',
  });

  return data.access;
};
