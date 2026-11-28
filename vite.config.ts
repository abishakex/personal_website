import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { localCmsPlugin } from './vite-plugin-local-cms';

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [
    react(),
    ...(command === 'serve' ? [localCmsPlugin()] : []),
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
}));
