import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import blogger from 'blogger-plugin/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    blogger({
      proxyBlog: 'https://ridersoportetecnico.blogspot.com',
      template: 'src/template.xml',
      modules: ['src/main.tsx'],
    }),
  ],
  base: process.env.VITE_BASE || '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  }
});
