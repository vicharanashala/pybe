import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' so the built game also works from any sub-folder or file share.
export default defineConfig({
  base: './',
  plugins: [react()],
})
