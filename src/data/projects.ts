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
export const PROJECTS: Project[] = [
  {
    name: 'Tháp 990',
    href: '/thap-990/',
    emoji: '🏢',
    color: 'linear-gradient(160deg,#ffb27a,#ff7a59 55%,#4a1942)',
    description: 'Game học từ vựng TOEIC: leo tòa tháp văn phòng 21 tầng',
  },
  {
    name: 'Merry Christmas, Nha Han',
    href: '/merry-christmas/',
    emoji: '🎄',
    color: 'radial-gradient(circle at 50% 35%,#5a3a00,#120800 75%)',
    description: 'Thiệp Giáng sinh 3D: cây thông bằng hạt sáng, điều khiển bằng cử chỉ tay',
  },
  {
    name: 'Học thuật toán từ số 0',
    href: '/hoc-thuat-toan/',
    emoji: '🧭',
    color: 'linear-gradient(160deg,#bfe3ee,#3b8fa8 60%,#13242e)',
    description: 'Khóa học thuật toán cho người mới: sơ đồ chạy từng bước, code Python và bài tập LeetCode',
  },
  {
    name: 'Tiệm Bánh Mây',
    href: '/tiem-banh-may/',
    emoji: '🥐',
    color: 'linear-gradient(160deg,#f3ece0,#c99a6b 55%,#7f5233)',
    description: 'Website mẫu cho tiệm bánh: thực đơn, giỏ hàng và trang 50 công thức bánh',
  },
];
