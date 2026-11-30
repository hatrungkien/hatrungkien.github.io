import type { BrainNode } from './types';

export const code: BrainNode = {
  id: 'code',
  label: 'C/C++ & chất lượng code',
  summary: 'Ngôn ngữ, concurrency, pattern, test, phân tích tĩnh.',
  details: `<p>Code nhúng sống 10 năm trên thiết bị của khách hàng; sửa lỗi qua OTA rất đắt. Chất lượng code là tính năng sản phẩm.</p>`,
  children: [
    {
      id: 'c-lang',
      label: 'C cho nhúng',
      summary: 'volatile, UB, bit manipulation, struct layout.',
      children: [
        {
          id: 'volatile',
          label: 'volatile & barrier',
          summary: 'volatile ≠ atomic ≠ memory barrier.',
          details: `<ul>
            <li><code>volatile</code>: buộc compiler đọc/ghi thật mỗi lần — cho thanh ghi phần cứng và biến ISR.</li>
            <li>Không đảm bảo atomic, không đảm bảo thứ tự với CPU khác/DMA.</li>
            <li>Cần thứ tự thật sự: <code>__DMB()</code>/<code>__DSB()</code> trên ARM, <code>atomic_*</code> của C11, hoặc <code>smp_mb()</code> trong kernel.</li>
          </ul>`,
          posts: ['volatile-va-memory-barrier-trong-c'],
        },
        {
          id: 'ub',
          label: 'Undefined behavior',
          summary: 'Thứ compiler được phép "tối ưu" mất.',
          details: `<ul>
            <li>Tràn số có dấu, dịch bit ≥ độ rộng kiểu, đọc biến chưa khởi tạo, vi phạm strict aliasing.</li>
            <li>Code "chạy được" ở <code>-O0</code> nhưng sai ở <code>-O2</code> thường là UB.</li>
            <li>Dùng <code>memcpy</code> để đổi kiểu dữ liệu thay vì ép con trỏ.</li>
          </ul>`,
        },
        {
          id: 'bits-structs',
          label: 'Bit & struct layout',
          summary: 'Endianness, padding, packed.',
          details: `<ul>
            <li>Bitfield phụ thuộc compiler — không dùng để map giao thức hoặc thanh ghi khi cần portable.</li>
            <li>Struct có padding; <code>__attribute__((packed))</code> có thể gây truy cập không align.</li>
            <li>Serialize thủ công theo byte, quy định rõ endianness của giao thức.</li>
            <li><code>static_assert(sizeof(hdr_t) == 16)</code> để bắt thay đổi layout.</li>
          </ul>`,
        },
        {
          id: 'memory-mgmt',
          label: 'Quản lý bộ nhớ',
          summary: 'Static, pool, tránh phân mảnh heap.',
          details: `<ul>
            <li>MCU: cấp phát tĩnh hoặc memory pool cố định kích thước; heap chỉ lúc khởi tạo.</li>
            <li>Đo stack thực tế (stack painting, high-water mark) thay vì đoán.</li>
            <li>Linux: theo dõi RSS dài ngày để phát hiện rò rỉ chậm.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'cpp-embedded',
      label: 'C++ cho nhúng',
      summary: 'RAII, zero-cost abstraction, không exception.',
      details: `<ul>
        <li><strong>RAII</strong> cho mọi tài nguyên: fd, socket, mutex lock, handle.</li>
        <li><code>constexpr</code>, <code>enum class</code>, <code>std::array</code>, <code>std::optional</code>, <code>std::span</code> — an toàn mà không tốn thêm.</li>
        <li>MCU thường tắt exception và RTTI (<code>-fno-exceptions -fno-rtti</code>); trả lỗi bằng <code>expected</code>/error code.</li>
        <li>Template giúp tránh virtual call nhưng làm tăng kích thước code — đo <code>size</code> của binary.</li>
        <li><code>std::unique_ptr</code> mặc định; <code>shared_ptr</code> chỉ khi ownership thực sự chia sẻ.</li>
      </ul>`,
    },
    {
      id: 'concurrency',
      label: 'Concurrency',
      summary: 'Atomic, memory order, lock-free.',
      posts: ['ring-buffer-lock-free-isr', 'single-thread-event-loop'],
      details: `<ul>
        <li>Data race là UB trong C11/C++11 — không phải "thỉnh thoảng sai".</li>
        <li>SPSC ring buffer với <code>atomic</code> acquire/release: mẫu chuẩn giữa ISR và task.</li>
        <li>Giảm chia sẻ trạng thái quan trọng hơn chọn khoá thông minh — message passing trước, mutex sau.</li>
        <li>ThreadSanitizer trên host để tìm race.</li>
      </ul>`,
    },
    {
      id: 'patterns',
      label: 'Design patterns',
      summary: 'State, observer, command, adapter, HAL.',
      details: `<ul>
        <li><strong>HAL / driver interface</strong>: tách logic khỏi phần cứng để test được trên PC.</li>
        <li><strong>State machine</strong>: chu trình giặt/sấy, kết nối, OTA.</li>
        <li><strong>Observer / pub-sub</strong>: sự kiện thiết bị → automation → notification.</li>
        <li><strong>Command queue</strong>: lệnh xuống thiết bị Zigbee/Z-Wave có retry, timeout.</li>
        <li><strong>Adapter</strong>: gom nhiều hãng camera về một interface.</li>
      </ul>`,
    },
    {
      id: 'testing',
      label: 'Testing',
      summary: 'Unit test trên host, HIL, test thực địa.',
      children: [
        {
          id: 'unit-test',
          label: 'Unit test trên host',
          summary: 'Nhanh, chạy trong CI.',
          details: `<ul>
            <li>GoogleTest/GoogleMock (C++), Unity/CMock hoặc Ceedling (C).</li>
            <li>Ưu tiên test parser giao thức, state machine, rule engine, logic OTA.</li>
            <li>Fake HAL thay phần cứng; test cả đường lỗi (timeout, NACK, CRC sai).</li>
          </ul>`,
        },
        {
          id: 'hil',
          label: 'Hardware-in-the-loop',
          summary: 'Test tự động trên board thật.',
          details: `<ul>
            <li>Rack board + relay cấp nguồn + UART + script Python (pytest) điều khiển.</li>
            <li>Mô phỏng mất điện, mất mạng, cảm biến lỗi.</li>
            <li>Chạy soak test nhiều ngày trước mỗi release.</li>
          </ul>`,
        },
        {
          id: 'sanitizers',
          label: 'Sanitizer & fuzzing',
          summary: 'ASan, UBSan, TSan, libFuzzer.',
          details: `<p>Build bản host với <code>-fsanitize=address,undefined</code> và chạy toàn bộ test. Fuzz parser nhận dữ liệu từ mạng/radio — tìm crash mà người viết test không nghĩ tới.</p>`,
        },
      ],
    },
    {
      id: 'static-analysis',
      label: 'Static analysis & MISRA',
      summary: 'Bắt lỗi trước khi chạy.',
      details: `<ul>
        <li><code>-Wall -Wextra -Werror</code> ngay từ đầu dự án.</li>
        <li>clang-tidy, cppcheck trong CI; MISRA C/C++ hoặc CERT cho sản phẩm an toàn cao.</li>
        <li>Không áp dụng mù quáng — mỗi deviation phải có lý do ghi lại.</li>
      </ul>`,
    },
    {
      id: 'clean-code',
      label: 'Clean code & style guide',
      summary: 'Code để người khác đọc.',
      details: `<ul>
        <li>Tên rõ nghĩa có đơn vị: <code>timeout_ms</code>, <code>temp_cx10</code>.</li>
        <li>Hàm làm một việc; xử lý lỗi ở đầu hàm (guard clause).</li>
        <li>Style guide tốt giải thích <em>vì sao</em>, có ví dụ nên/không nên, và được tự động hoá bằng formatter/linter.</li>
        <li>Mình từng đề xuất và xây dựng coding style guide cho ngôn ngữ script nội bộ ở LG.</li>
      </ul>`,
    },
  ],
};
