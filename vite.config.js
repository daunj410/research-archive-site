import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite 프로젝트 기본 설정 (React + Tailwind CSS 연동)
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
