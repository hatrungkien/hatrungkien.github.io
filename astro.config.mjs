// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hatrungkien.github.io',
  // Nhúng CSS vào từng trang: tránh trang mất format khi trình duyệt còn cache HTML cũ
  // trỏ tới file CSS (tên có hash) đã bị thay bởi lần deploy mới.
  build: { inlineStylesheets: 'always' },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
