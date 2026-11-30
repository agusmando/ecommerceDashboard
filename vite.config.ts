import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        // Alias @ to the src directory
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          // Vendors separados por dominio: cambian poco entre deploys, así el
          // browser los cachea aunque el código de la app cambie.
          // vendor-data es una WHITELIST de deps usadas por el shell/páginas
          // base: cualquier otra dep (recharts y las suyas, lucide-react, etc.)
          // queda en el chunk de quien la importa y sigue cargando async.
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (/[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) return 'vendor-react';
            if (/[\\/]node_modules[\\/](axios|@reduxjs[\\/]toolkit|react-redux|@radix-ui[\\/]|cmdk|sonner|clsx|tailwind-merge)[\\/]/.test(id)) return 'vendor-data';
            if (/[\\/]node_modules[\\/](recharts|d3-[a-z-]+|victory-vendor|decimal\.js-light)[\\/]/.test(id)) return 'vendor-charts';
          },
        },
      },
    },
    server: {
      // En desarrollo, /api/* se redirige al backend para evitar CORS.
      proxy: {
        '/api': { target: proxyTarget, changeOrigin: true },
      },
    },

    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    assetsInclude: ['**/*.svg', '**/*.csv'],
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  }
})
