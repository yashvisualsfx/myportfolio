import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // three/r3f/drei are required immediately by the above-the-fold Hero
    // scene, so they can't be deferred past initial load — the large chunk
    // is expected for a WebGL-forward site, not a splitting bug.
    chunkSizeWarningLimit: 1000,
  },
})
