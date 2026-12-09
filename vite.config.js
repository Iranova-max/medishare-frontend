import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configure React et le serveur local de développement.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    proxy: {
      // Transmet les appels /api au backend local pendant le développement.
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  // Utilise le même port et le même proxy pour le serveur d'aperçu du build.
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
