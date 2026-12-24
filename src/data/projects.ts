/** Các dự án đang thử (game, công cụ, demo...) hiển thị ở tab Ideas, dạng lưới icon như màn hình ứng dụng. */
export interface Project {
  /** Tên hiện dưới icon */
  name: string;
  /** Link tới dự án (trang chạy thử, repo, store...) */
  href: string;
  /** Ảnh icon trong public/, ví dụ '/projects/snake.png' (vuông, ≥ 256px). Bỏ trống thì dùng emoji. */
  icon?: string;
  /** Emoji thay cho ảnh khi chưa có icon */
  emoji?: string;
  /** Màu nền icon (CSS color/gradient) khi dùng emoji */
  color?: string;
  /** Mô tả ngắn, hiện khi rê chuột */
  description?: string;
}

// Thêm dự án vào đây, ví dụ:
// { name: 'Snake', href: 'https://hatrungkien.github.io/snake/', emoji: '🐍', color: 'linear-gradient(135deg,#34d399,#059669)', description: 'Rắn săn mồi' },
export const PROJECTS: Project[] = [];
