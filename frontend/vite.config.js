import http from 'node:http';
import net from 'node:net';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

function probeHostPort(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.setTimeout(250);
    socket.on('connect', () => {
      socket.destroy();
      resolve(host);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(null);
    });
    socket.on('error', () => {
      socket.destroy();
      resolve(null);
    });
  });
}

async function resolveActiveBackendTarget() {
  for (const port of [4000, 8080]) {
    const found =
      (await probeHostPort('127.0.0.1', port)) || (await probeHostPort('::1', port));
    if (found) {
      return { host: found, port };
    }
  }
  return null;
}

function forwardRequest(req, res, host, port) {
  const hostHeader = host.includes(':') ? `[${host}]:${port}` : `${host}:${port}`;
  const proxyReq = http.request(
    {
      hostname: host,
      port,
      path: req.originalUrl || req.url,
      method: req.method,
      headers: { ...req.headers, host: hostHeader }
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    }
  );
  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          devBackendOffline: true,
          error: 'Gagal terhubung ke backend'
        })
      );
    }
  });
  res.on('close', () => {
    if (!res.writableEnded) {
      proxyReq.destroy();
    }
  });
  req.pipe(proxyReq);
}

function offlineBackendGuardPlugin() {
  return {
    name: 'offline-backend-guard',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res) => {
        const target = await resolveActiveBackendTarget();
        if (target) {
          return forwardRequest(req, res, target.host, target.port);
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            devBackendOffline: true,
            error: 'Backend belum aktif di port 4000 atau 8080'
          })
        );
      });

      server.middlewares.use('/uploads', async (req, res) => {
        const target = await resolveActiveBackendTarget();
        if (target) {
          return forwardRequest(req, res, target.host, target.port);
        }
        res.writeHead(302, { Location: '/dashboard-logo.png' });
        res.end();
      });
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    offlineBackendGuardPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['default-logo.png', 'dashboard-logo.png', 'manifest.json'],
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/dashboard'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'slims-dashboard-api',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 7
              }
            }
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/uploads/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'slims-uploads-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ]
      }
    })
  ],
  server: {
    host: true,
    port: 5175,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true
      }
    }
  }
});
