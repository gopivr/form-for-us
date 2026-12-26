import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Everything goes through the API gateway, as in production.
    proxy: {
      '/api': {
        target: process.env.VITE_API_GATEWAY_URL || 'http://127.0.0.1:8080',
        changeOrigin: true
      }
    }
  }
})
