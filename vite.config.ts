import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Elke pagina is een eigen HTML-bestand (geen framework, geen router).
export default defineConfig({
  base: './', // relatieve paden: werkt ook op GitHub Pages in een submap
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        login: resolve(import.meta.dirname, 'login.html'),
        registreren: resolve(import.meta.dirname, 'registreren.html'),
        dashboard: resolve(import.meta.dirname, 'dashboard.html'),
        transacties: resolve(import.meta.dirname, 'transacties.html'),
        budgetten: resolve(import.meta.dirname, 'budgetten.html'),
      },
    },
  },
});
