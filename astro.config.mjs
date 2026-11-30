// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hatrungkien.github.io',
  // Nhúng CSS vào từng trang: tránh trang mất format khi trình duyệt còn cache HTML cũ
  // trỏ tới file CSS (tên có hash) đã bị thay bởi lần deploy mới.
  build: { inlineStylesheets: 'always' },
  // mermaid là chunk lớn nhưng chỉ tải động trên trang có sơ đồ
  vite: { build: { chunkSizeWarningLimit: 3000 } },
  markdown: {
    // Khối ```mermaid không qua Shiki: components/Mermaid.astro vẽ chúng thành sơ đồ ở client
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
