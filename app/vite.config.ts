import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Vercel and other root-hosted targets build with BASE_PATH=/ (the default).
// GitHub Pages (project site) serves from /MesFins/, so its workflow sets BASE_PATH=/MesFins/.
// Normalise so a MSYS/Git-Bash path conversion (e.g. C:/Program Files/Git/MesFins/) still yields /MesFins/.
function resolveBase(raw?: string): string {
  if (!raw) return '/'
  let path = raw.replace(/\\/g, '/').trim()

  // MSYS/Git-Bash rewrites "/MesFins/" into e.g. "C:/Program Files/Git/MesFins/".
  const msys = path.match(/\/Git\/(.+)$/i)
  if (msys) path = '/' + msys[1]
  else if (/^\/[a-z]\//i.test(path)) path = path.slice(2) // "/c/Users/..." -> "/Users/..."

  path = path.replace(/\/{2,}/g, '/')
  if (!path.startsWith('/')) path = '/' + path
  if (!path.endsWith('/')) path = path + '/'
  return path
}

const base = resolveBase(process.env.BASE_PATH)

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg', 'maskable-icon.svg'],
      manifest: {
        name: 'MesFins — Coach financier',
        short_name: 'MesFins',
        description: 'Le coach financier qui te dit combien tu peux dépenser cette semaine. Pensé pour le FCFA, 100 % sur ton appareil.',
        lang: 'fr',
        theme_color: '#070b14',
        background_color: '#070b14',
        display: 'standalone',
        orientation: 'portrait',
        scope: base,
        start_url: base,
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webmanifest}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webcache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})