import type { BrainNode } from './types';

export const career: BrainNode = {
  id: 'career',
  label: 'Kỹ năng nghề',
  summary: 'Tư duy sản phẩm, quy trình, dẫn dắt, làm việc quốc tế.',
  details: `<p>Sau một thời gian, kỹ năng kỹ thuật trở thành điều kiện cần. Thứ phân biệt kỹ sư lâu năm là <strong>tư duy sản phẩm và khả năng làm cho cả đội làm việc tốt</strong>.</p>`,
  children: [
    {
      id: 'product-thinking',
      label: 'Tư duy sản phẩm',
      summary: 'Mass production, chi phí, lỗi ngoài thực tế.',
      details: `<ul>
        <li>Một lỗi nhân với số lượng thiết bị đã bán. Một cent BOM nhân với triệu sản phẩm.</li>
        <li>Hiểu quy trình nhà máy: nạp firmware, test cuối dây chuyền, cấp khoá/serial.</li>
        <li>Thiết kế để sửa được từ xa: log, telemetry, OTA.</li>
        <li>Mình làm firmware cho máy giặt & máy sấy LG sản xuất hàng loạt — mỗi thay đổi đều qua QA/QC chặt.</li>
      </ul>`,
    },
    {
      id: 'requirements',
      label: 'Phân tích yêu cầu',
      summary: 'Hỏi đúng trước khi code.',
      details: `<ul>
        <li>Yêu cầu phi chức năng quan trọng không kém: thời gian boot, tiêu thụ điện, nhiệt độ hoạt động, tuổi thọ.</li>
        <li>Ghi rõ giả định và trường hợp ngoại lệ (mất điện, mất mạng, người dùng thao tác sai).</li>
        <li>Làm proof-of-concept sớm cho phần rủi ro nhất.</li>
      </ul>`,
    },
    {
      id: 'code-review',
      label: 'Code review & mentoring',
      summary: 'Nâng chất lượng cả đội.',
      details: `<ul>
        <li>Review tập trung vào đúng/sai, xử lý lỗi, concurrency, tài nguyên — formatter lo phần còn lại.</li>
        <li>Giải thích "vì sao", gợi ý thay vì ra lệnh.</li>
        <li>Pair debugging với người mới là cách truyền kinh nghiệm nhanh nhất.</li>
      </ul>`,
    },
    {
      id: 'pm',
      label: 'Quản lý dự án',
      summary: 'PM & Lead Dev, team 11 người.',
      details: `<ul>
        <li>Milestone theo phần cứng: sample → pilot → mass production.</li>
        <li>Rủi ro thường nằm ở tích hợp (SoC mới, module 4G) — làm sớm.</li>
        <li>Vừa PM vừa lead dev: dành thời gian cố định cho review và gỡ khó cho team.</li>
        <li>Đã dẫn dắt Home Controller Premium: tích hợp Samsung Artik + SIMCOM 4G, chuyển sang microservice.</li>
      </ul>`,
      related: ['microservice'],
    },
    {
      id: 'agile',
      label: 'Agile & Waterfall',
      summary: 'Sprint cho phần mềm, mốc cố định cho phần cứng.',
      details: `<ul>
        <li>Phần cứng và chứng nhận đi theo mốc cố định; phần mềm theo sprint — phải kết hợp.</li>
        <li>Definition of Done gồm self-test trên thiết bị thật.</li>
        <li>Jira theo dõi issue từ QA/QC đến khi đóng.</li>
      </ul>`,
    },
    {
      id: 'global',
      label: 'Làm việc quốc tế',
      summary: 'On-site Seoul & Changwon, tiếng Anh.',
      posts: ['bai-hoc-on-site-han-quoc'],
      details: `<ul>
        <li>Viết ra: tóm tắt quyết định sau mỗi cuộc họp, câu hỏi kèm log/ảnh.</li>
        <li>Sơ đồ thay cho đoạn văn dài.</li>
        <li>Gặp trực tiếp khi on-site giúp tích hợp nhanh hơn nhiều so với email.</li>
        <li>Tiếng Anh (TOEIC 850) là ngôn ngữ chung.</li>
      </ul>`,
    },
    {
      id: 'learning',
      label: 'Học liên tục',
      summary: 'Nguồn học mình tin dùng.',
      details: `<ul>
        <li>Sách: <em>Making Embedded Systems</em> (Elecia White), <em>Linux Device Drivers</em>, <em>Mastering Embedded Linux Programming</em>, <em>The Definitive Guide to ARM Cortex-M</em>.</li>
        <li>Đọc source: Linux kernel, Zephyr — học cách người giỏi tổ chức code.</li>
        <li>Luyện thuật toán trên LeetCode để giữ tư duy giải quyết vấn đề.</li>
        <li>Viết blog này: giải thích lại cho người khác là cách học sâu nhất.</li>
      </ul>`,
    },
  ],
};
