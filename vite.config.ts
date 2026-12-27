import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { prerender } from './scripts/prerender'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    prerender(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'icons/*.png'],
      manifest: {
        name: 'FileMint: free file tools',
        short_name: 'FileMint',
        description:
          '35 free tools for PDFs, images and documents. The work happens in your browser tab, so your files never leave your device.',
        theme_color: '#ffffff',
        background_color: '#b9e4cd',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        categories: ['productivity', 'utilities'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,svg,png,webp,woff2}', 'app.html'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // share.png is only for link previews.
        // The iPhone photo decoder is large, so it is kept only after its first use.
        globIgnores: ['images/share.png', '**/heic-to-*.js'],
        navigateFallback: '/app.html',
        navigateFallbackDenylist: [/\.(xml|txt)$/],
        runtimeCaching: [
          { urlPattern: /\/assets\/heic-to-.*\.js$/, handler: 'CacheFirst', options: { cacheName: 'photo-decoder', expiration: { maxEntries: 1 } } },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-stylesheets' },
          },
        ],
      },
    }),
  ],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
  },
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
  },
})
