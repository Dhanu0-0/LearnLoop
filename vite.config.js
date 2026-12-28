import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import serviceWorker from './plugins/serviceWorker.js';

// In `npm run dev` there is no Vercel runtime, so serve api/ai.js through Vite.
function devApi() {
  return {
    name: 'learnloop-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/ai', async (req, res) => {
        const { default: handler } = await server.ssrLoadModule('/api/ai.js');
        await handler(req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  if (mode === 'development') {
    try {
      process.loadEnvFile('.env.local');
    } catch {
      /* no local env file */
    }
  }
  return { plugins: [react(), devApi(), serviceWorker()] };
});
