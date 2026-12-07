import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const API_TARGET = process.env.VITE_DEV_API || 'http://localhost:4000';

// Extra hostnames allowed to reach the dev server (comma separated).
// Used for hosted previews; keeps the check strict instead of allowing everything.
const EXTRA_HOSTS = (process.env.VITE_ALLOWED_HOSTS || '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // shared/content.js lives outside the client root, next to the server.
      '@shared': fileURLToPath(new URL('../shared', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['localhost', '127.0.0.1', ...EXTRA_HOSTS],
    fs: {
      // allow reading the shared/ folder that sits beside client/
      allow: ['..'],
    },
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        // keep the heavy 3D dependency out of the app shell
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
