import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  publicDir: 'public_assets',
  plugins: [
    tailwindcss(),
    react()
  ],
  server: {
    port: 5173,
    // open: '/login'
  }
})
