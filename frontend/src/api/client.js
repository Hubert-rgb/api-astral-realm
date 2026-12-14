import axios from 'axios';

/**
 * Shared axios instance. In development every request goes through the Vite proxy
 * (see vite.config.js), so the base URL stays empty.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/** Turns an axios error into a short, human readable message. */
export function describeError(error) {
  if (!error) return 'Unknown error';
  if (error.response) {
    const { status, data } = error.response;
    const detail = typeof data === 'string' ? data : data?.message || data?.error;
    return `Server error ${status}${detail ? `: ${detail}` : ''}`;
  }
  if (error.request) return 'The game server is not responding. Is the backend running on port 8080?';
  return error.message || String(error);
}
