import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Im Dev-Modus leitet Vite /api an das Spring-Boot-Backend weiter (gleiche Origin -> Cookies funktionieren).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
