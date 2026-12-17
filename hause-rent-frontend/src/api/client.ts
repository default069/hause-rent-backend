import axios from 'axios';

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
});

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status: number | undefined = error.response?.status;
    const body = error.response?.data;
    // Some backend handlers spell the key "errro".
    const message =
      body?.error ||
      body?.errro ||
      (!status || status >= 500
        ? 'The server is not responding. Check that the Go backend and PostgreSQL are running.'
        : `Request failed (${status}).`);
    return Promise.reject(new ApiError(message, status));
  }
);
