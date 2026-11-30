// Mind map "My brain" — kiến thức của một kỹ sư phần mềm nhúng, chia theo nhánh.
// Mỗi nhánh nằm trong một file riêng để dễ bổ sung.
import type { BrainNode } from './types';
import { hardware } from './hardware';
import { peripherals } from './peripherals';
import { rtos } from './rtos';
import { linux } from './linux';
import { storage } from './storage';
import { security } from './security';
import { code } from './code';
import { connectivity } from './connectivity';
import { architecture } from './architecture';
import { debug } from './debug';
import { tooling } from './tooling';
import { career } from './career';

export type { BrainNode, BrainText } from './types';
export { BRAIN_EN } from './en';

export const BRAIN: BrainNode = {
  id: 'root',
  label: "Kien's Brain",
  summary: 'Bản đồ kiến thức của một kỹ sư phần mềm nhúng — từ transistor đến sản phẩm triệu người dùng.',
  details: `
    <p>Mình xây bản đồ này theo câu hỏi: <em>"Một kỹ sư nhúng lâu năm, làm ra sản phẩm chạy ổn định ngoài thực tế, cần nắm những gì?"</em>. Nó là tổng hợp từ kinh nghiệm dự án của mình, sách, datasheet và những bài học từ các anh chị đi trước.</p>
    <p>Bản đồ đi từ dưới lên: <strong>phần cứng → ngoại vi → RTOS/Linux → lưu trữ & bảo mật → code → kết nối → kiến trúc → debug → công cụ → kỹ năng nghề</strong>.</p>
    <ul>
      <li>Click vào một node để xem chi tiết và mở nhánh con; click lần nữa để thu gọn.</li>
      <li>Số bên cạnh node là số nhánh con.</li>
      <li>Kéo để di chuyển, cuộn chuột hoặc pinch để zoom; ô tìm kiếm không cần gõ dấu.</li>
    </ul>`,
  children: [hardware, peripherals, rtos, linux, storage, security, code, connectivity, architecture, debug, tooling, career],
};
