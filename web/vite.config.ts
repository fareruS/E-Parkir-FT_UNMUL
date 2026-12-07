import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replaceAll('\\', '/')
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/scheduler/')
          ) {
            return 'react-vendor'
          }
          if (normalized.includes('/node_modules/three/examples/')) return 'three-addons'
          if (normalized.includes('/node_modules/three/')) return 'three-core'
          if (normalized.includes('/node_modules/@ui-sdk/')) return 'ui-sdk'
          if (normalized.includes('/node_modules/@hugeicons/')) return 'icons'
          if (normalized.includes('/src/components/liquid-glass/')) return 'liquid-glass'
          return undefined
        },
      },
    },
  },
})
