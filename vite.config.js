import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@/api': path.resolve(__dirname, './src/api'),
      '@/components': path.resolve(__dirname, './Components'),
      '@/Pages': path.resolve(__dirname, './Pages'),
      '@/utils': path.resolve(__dirname, './src/utils.js'),
      '@/lib': path.resolve(__dirname, './lib'),
      '@': path.resolve(__dirname, '.')
    }
  }
});
