import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // วางในโฟลเดอร์ย่อยของเว็บได้
  server: { host: true }, // เปิดจากมือถือใน Wi-Fi เดียวกันได้
  preview: { host: true },
});
