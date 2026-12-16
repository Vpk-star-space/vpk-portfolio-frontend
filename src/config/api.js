import { io } from 'socket.io-client';

const getBackendUrl = () => {
  if (import.meta.env.DEV) {
    const host = window.location.hostname;
    const isLocalOrLan = /^(localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
    if (isLocalOrLan) return ''; // Routes through Vite dev proxy on both laptop and phone
  }
  return import.meta.env.VITE_BACKEND_URL || 'https://vpk-portfolio-backend.onrender.com';
};

export const BACKEND_URL = getBackendUrl();
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export const ADMIN_ROUTE = import.meta.env.VITE_ADMIN_ROUTE || '/fallback-admin-route';

// Single shared Socket.IO instance across the entire app (connects only after auth token is set)
export const socket = io(BACKEND_URL || undefined, { autoConnect: false });