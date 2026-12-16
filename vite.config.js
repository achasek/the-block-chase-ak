import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { bidApi } from './scripts/bid-api.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), bidApi()],
})
