import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: resolve('src/renderer'),
  define: { 'import.meta.env.VITE_BROWSER_PREVIEW': JSON.stringify('true') },
  plugins: [react()],
  resolve: { alias: { '@shared': resolve('src/shared'), '@renderer': resolve('src/renderer') } },
  server: { host: '127.0.0.1' }
})
