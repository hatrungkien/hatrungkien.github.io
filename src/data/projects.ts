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

/** Một nhóm dự án, hiện thành một mục có tiêu đề riêng */
export interface ProjectGroup {
  title: string;
  projects: Project[];
}

// Các nhóm hiện theo đúng thứ tự dưới đây. Thêm dự án vào nhóm phù hợp, ví dụ:
// { name: 'Snake', href: 'https://hatrungkien.github.io/snake/', emoji: '🐍', color: 'linear-gradient(135deg,#34d399,#059669)', description: 'Rắn săn mồi' },
export const PROJECT_GROUPS: ProjectGroup[] = [
  {
    title: 'Cho em bé Chua Chua',
    projects: [
      {
        name: 'HR in 50 days',
        href: '/hoc-hr/',
        emoji: '🤝',
        color: 'linear-gradient(160deg,#ffd98a,#0b5c70 60%,#06323d)',
        description: 'Học liệu nhân sự song ngữ Việt và Anh, có bài tập và theo dõi tiến độ',
      },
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
        name: 'Tiệm Bánh Mây',
        href: '/tiem-banh-may/',
        emoji: '🥐',
        color: 'linear-gradient(160deg,#f3ece0,#c99a6b 55%,#7f5233)',
        description: 'Website mẫu cho tiệm bánh: thực đơn, giỏ hàng và trang 50 công thức bánh',
      },
    ],
  },
  {
    title: 'Cho tôi',
    projects: [
      {
        name: 'Thuật toán',
        href: '/hoc-thuat-toan/',
        emoji: '🧭',
        color: 'linear-gradient(160deg,#bfe3ee,#3b8fa8 60%,#13242e)',
        description: 'Khóa học thuật toán cho người mới: sơ đồ chạy từng bước, code Python và bài tập LeetCode',
      },
      {
        name: 'Học làm game',
        href: '/hoc-lam-game/',
        emoji: '🎮',
        color: 'linear-gradient(160deg,#ffd84d,#f2a900 55%,#16130c)',
        description: 'Giáo trình Godot 16 bộ cho người mới, game mẫu chơi được ngay trên trang',
      },
      {
        name: 'Cờ vua',
        href: '/co-vua/',
        emoji: '♞',
        color: 'linear-gradient(160deg,#f6d9b8,#a3324b 60%,#3b0d1b)',
        description: 'Khai cuộc London, Caro-Kann, Slav, hơn 3.000 bài chiến thuật và đấu với máy',
      },
      {
        name: 'Tiếng Hàn',
        href: '/tieng-han/',
        emoji: '🚇',
        color: 'linear-gradient(160deg,#9fd0ff,#0052a4 60%,#00264d)',
        description: '32 bài tiếng Hàn cho người Việt, kho ngữ pháp, từ vựng và đề luyện TOPIK II',
      },
      {
        name: 'Software architecture',
        href: '/kien-truc-phan-mem/',
        emoji: '📐',
        color: 'linear-gradient(160deg,#b8ccff,#2f55b8 60%,#0a1c44)',
        description: 'Giáo trình software architecture có sơ đồ, mini test và ví dụ từ hệ thống nhúng',
      },
      {
        name: 'Design pattern',
        href: '/design-pattern/',
        emoji: '🧩',
        color: 'linear-gradient(160deg,#ffe2a8,#1f8a86 60%,#101c1d)',
        description: '23 pattern GoF và sáu mẫu cho firmware, có event-driven, code C, C++ và Zephyr',
      },
      {
        name: 'Rattle',
        href: '/hoc-rattle/',
        emoji: '🔗',
        color: 'linear-gradient(160deg,#b9f0c9,#0b7a5c 60%,#00332c)',
        description: '13 bài nhập môn Rattle, ngôn ngữ giống Rust có chứng minh hình thức',
      },
      {
        name: 'Shop',
        href: '/so-tinh-lai/',
        emoji: '🧾',
        color: 'linear-gradient(160deg,#ffe08a,#d6402f 60%,#14213f)',
        description: 'Tính lãi thật khi bán hàng online sau phí sàn, đơn hoàn và quảng cáo',
      },
      {
        name: 'AI deep learning',
        href: '/vo-tu-hoc-ai/',
        emoji: '📓',
        color: 'linear-gradient(160deg,#e4d9ff,#6a4bc4 60%,#2a1a5e)',
        description: '44 bài từ toán và Python đến Transformer, có phòng thí nghiệm và bài luyện code',
      },
      {
        name: 'AI agents',
        href: '/luyen-tap-agent/',
        emoji: '🛠️',
        color: 'linear-gradient(160deg,#8fd3ff,#2f5680 60%,#0a2540)',
        description: 'Xem một agent mẫu mắc lỗi và tập chặn lỗi đó',
      },
    ],
  },
];
