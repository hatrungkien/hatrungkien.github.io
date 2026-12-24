# hatrungkien.github.io

Blog cá nhân xây bằng [Astro](https://astro.build), tự deploy lên GitHub Pages qua GitHub Actions.

## Các tab

| Tab | Trang | Nội dung lấy từ |
|-----|-------|-----------------|
| **Newsfeed** | `/` | `src/content/posts/*.md` |
| **About me** | `/about/` | `src/config.ts` (tên, link) + `src/data/resume.ts` (kinh nghiệm, kỹ năng) |
| **My brain** | `/brain/` | `src/data/brain.ts` (cây kiến thức của mind map) |
| **Ideas** | `/ideas/` | `src/data/projects.ts` (các dự án đang thử: tên, link, icon ảnh trong `public/` hoặc emoji) |

## Chạy local

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # build ra dist/
```

## Viết bài mới

Tạo file `src/content/posts/ten-bai-viet.md`:

```markdown
---
title: 'Tiêu đề bài viết'
description: 'Mô tả ngắn hiện trên Newsfeed'
date: 2026-12-01
tags: ['embedded-linux', 'cpp']
draft: false   # true = chưa đăng
---

Nội dung Markdown...
```

## Thêm kiến thức vào mind map

Thêm một object vào đúng nhánh trong `src/data/brain.ts`:

```ts
{
  id: 'rust-embedded',          // duy nhất, dùng cho link /brain/#rust-embedded
  label: 'Rust embedded',       // chữ trên sơ đồ
  summary: 'Một dòng tóm tắt',
  details: `<p>Nội dung HTML khi click vào node</p>`,
  related: ['modern-cpp'],      // tuỳ chọn: id các node liên quan
}
```

## Link mạng xã hội

Sửa `LINKS` trong `src/config.ts`. Link nào để trống sẽ tự ẩn.

## Deploy

Mỗi lần push lên `main`, workflow `.github/workflows/deploy.yml` sẽ build và deploy.
Lần đầu cần vào **Settings → Pages → Build and deployment → Source** và chọn **GitHub Actions**.
