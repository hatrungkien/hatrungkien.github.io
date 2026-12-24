/** Các dự án game hiển thị ở tab Ideas, dạng lưới icon như màn hình ứng dụng. */
export interface Game {
  /** Tên hiện dưới icon */
  name: string;
  /** Link tới game (trang chơi, repo, store...) */
  href: string;
  /** Ảnh icon trong public/, ví dụ '/games/snake.png' (vuông, ≥ 256px). Bỏ trống thì dùng emoji. */
  icon?: string;
  /** Emoji thay cho ảnh khi chưa có icon */
  emoji?: string;
  /** Màu nền icon (CSS color/gradient) khi dùng emoji */
  color?: string;
  /** Mô tả ngắn, hiện khi rê chuột */
  description?: string;
}

// Thêm game vào đây, ví dụ:
// { name: 'Snake', href: 'https://hatrungkien.github.io/snake/', emoji: '🐍', color: 'linear-gradient(135deg,#34d399,#059669)', description: 'Rắn săn mồi' },
export const GAMES: Game[] = [];
