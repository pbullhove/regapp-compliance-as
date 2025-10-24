import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // vi bruker manifestet i /public, så la plugin generere kun SW
      manifest: false,
      registerType: 'autoUpdate',
      injectRegister: 'auto', // injiserer registrering automatisk
      // (valgfritt) hva som caches
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
      },
    })
  ]
})
