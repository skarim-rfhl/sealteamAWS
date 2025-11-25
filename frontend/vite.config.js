import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
  server: {
    proxy: {
      '/one-bank/api': {
        target: 'https://05c3z52cid.execute-api.us-east-1.amazonaws.com',
        changeOrigin: true,
        secure: true,
        // /one-bank/api/... → /prod/...
        rewrite: (path) => path.replace(/^\/one-bank\/api/, '/prod'),
        // Add API key header if configured (for API Gateway authentication)
        configure: (proxy, _options) => {
          const apiKey = process.env.VITE_ONEBANK_API_KEY;
          if (apiKey) {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('x-api-key', apiKey);
            });
          }
        },
      },
    },
  },
  build: {
    target: 'es2018',
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 100000000,
    cssCodeSplit: false,
    brotliSize: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});



