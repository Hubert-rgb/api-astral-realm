import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Every URL prefix exposed by the Spring Boot backend (api-astral-realm).
// In development they are proxied to the backend, so no CORS setup is needed
// (the backend only whitelists a single LAN origin in WebConfigure.java).
const API_PREFIXES = [
  '/user-controller',
  '/galaxy-controller',
  '/galaxy-points-controller',
  '/planet-points-controller',
  '/building-controller',
  '/army-controller',
  '/industry-ship-controller',
  '/attack-ship-controller',
  '/attack-controller',
  '/binder',
  '/timer-entity-controller',
  '/timer-action-controller',
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_BACKEND_URL || 'http://localhost:8080';
  return {
    plugins: [react()],
    server: {
      port: 3000,
      proxy: Object.fromEntries(
        API_PREFIXES.map((p) => [
          p,
          {
            target,
            changeOrigin: true,
            // Some controllers carry @CrossOrigin("http://127.0.0.1:5500") and WebConfigure allows a single
            // LAN origin, so a browser Origin header would get 403. Proxied calls are same-origin anyway.
            configure: (proxy) => proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin')),
          },
        ]),
      ),
    },
    test: { environment: 'node' },
  };
});
