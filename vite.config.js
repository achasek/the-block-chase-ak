import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { bidApi } from './scripts/bid-api.js'

// https://vite.dev/config/
export default defineConfig({
  // BID_DATA_FILE lets the e2e server save bids to a temporary copy.
  plugins: [react(), bidApi({ dataFile: process.env.BID_DATA_FILE })],
})
