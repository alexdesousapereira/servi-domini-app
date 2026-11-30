import { defineConfig } from 'vitest/config';

export default defineConfig({
  // caminhos relativos: necessário para o Capacitor (Android/iOS) carregar o build
  base: './',
  server: { port: 5173, open: true },
  build: { outDir: 'dist', assetsInlineLimit: 0 },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
