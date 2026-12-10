import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import sri from 'vite-plugin-sri-gen';

export default defineConfig({
  plugins: [
    react(),
    sri({
      algorithm: 'sha384',
      importMapIntegrity: false,
      preloadDynamicChunks: true,
      runtimePatchDynamicLinks: true,
    }),
  ],
  base: '/',
});
