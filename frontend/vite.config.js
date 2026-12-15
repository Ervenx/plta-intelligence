import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Saat development, teruskan /api ke FastAPI lokal (uvicorn)
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})
