import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import pagePreviews from './vite-page-previews.js'

export default defineConfig({
    assetsInclude: ['**/*.HEIC'],
  plugins: [vue(), pagePreviews()],
  // Drop console.log from production builds: several log customer and payment data
  esbuild: { pure: ['console.log'] },
  define: {
    global: 'globalThis',
  },
  base: '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 3000,
    open: true,
    host: true, // Allow external connections
    allowedHosts: [
      'terrazapineda.com',
      'www.terrazapineda.com'
    ],
    proxy: {
      '/terraza/api': {
        target: 'https://terrazapineda-backend.onrender.com',
        changeOrigin: true,
        secure: true,
      },
      '/auth': {
        target: 'https://terrazapineda-backend.onrender.com',
        changeOrigin: true,
        secure: true,
      },
      '/api': {
        target: 'https://terrazapineda-backend.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  }
}) 