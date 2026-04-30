import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      // Proxy lokal ini menghindari CORS saat development karena browser
      // hanya melakukan request ke origin Vite, bukan langsung ke backend.
      '/marketing-api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/marketing-api/, ''),
      },
      '/internal-api': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/internal-api/, ''),
      },
    },
  },
})
