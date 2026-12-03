import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The plain-Java API runs on 8081; in development the browser only talks to Vite, which forwards /api.
    proxy: { '/api': 'http://localhost:8081' },
  },
  // the main bundle carries all four languages; pages and MediaPipe are split out and load on demand
  build: { chunkSizeWarningLimit: 600 },
})
