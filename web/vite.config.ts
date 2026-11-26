import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Porta 3000 = "Site URL" padrão do Supabase, então o link de login volta certo.
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
});
