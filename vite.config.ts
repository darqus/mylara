import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

import packageJson from './package.json'

export default defineConfig(({ mode }) => ({
  // The production site is a GitHub Pages project site served from /mylara/,
  // so assets and the router base must use the repository path. The dev
  // server keeps the root path.
  base: mode === 'production' ? '/mylara/' : '/',

  plugins: [vue(), tsconfigPaths()],

  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(packageJson.version),
  },

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('firebase')) {
              return 'firebase-vendor'
            }

            return 'vendor'
          }

          return undefined
        },
      },
    },
  },
}))
