import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    allowedHosts: ['bob.nivixsa.com', '.nivixsa.com']
  },
  preview: {
    port: 3000,
    host: true,
    allowedHosts: ['bob.nivixsa.com', '.nivixsa.com']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-icons': ['lucide-react'],
          'supabase-vendor': ['@supabase/supabase-js']
        }
      }
    }
  }
});
