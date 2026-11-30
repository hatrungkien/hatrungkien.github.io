import type { BrainNode } from './types';

export const debug: BrainNode = {
  id: 'debug',
  label: 'Debug & đo lường',
  summary: 'Từ printf đến JTAG, logic analyzer và oscilloscope.',
  details: `<p>Kỹ năng quan trọng nhất của kỹ sư nhúng. Lỗi thật thường chỉ xảy ra ngoài thực tế, sau nhiều ngày chạy, và nằm ở ranh giới giữa phần mềm với phần cứng. Nguyên tắc: <strong>đo, đừng đoán</strong>.</p>`,
  children: [
    {
      id: 'instruments',
      label: 'Thiết bị đo',
      summary: 'Nhìn thấy tín hiệu thật.',
      children: [
        {
          id: 'logic-analyzer',
          label: 'Logic analyzer',
          summary: 'Giải mã giao thức số theo thời gian.',
          posts: ['logic-analyzer-debug-uart-i2c-spi'],
          details: `<ul>
            <li>Ghi nhiều kênh số cùng lúc, decode UART/I2C/SPI/CAN/1-Wire thành byte.</li>
            <li>Tần số lấy mẫu ≥ 4–10 lần tần số tín hiệu.</li>
            <li>Mẹo: thêm một GPIO "debug" toggle tại điểm quan trọng trong code → thấy code và bus trên cùng một trục thời gian.</li>
            <li>Công cụ: Saleae Logic, sigrok/PulseView với analyzer giá rẻ.</li>
            <li>Không thấy được vấn đề analog (ringing, mức điện áp sai) — lúc đó cần oscilloscope.</li>
          </ul>`,
        },
        {
          id: 'oscilloscope',
          label: 'Oscilloscope',
          summary: 'Thấy dạng sóng analog thật.',
          posts: ['oscilloscope-cho-lap-trinh-vien-firmware'],
          details: `<ul>
            <li>Đo mức điện áp, thời gian cạnh lên/xuống, ringing, glitch, nhiễu nguồn.</li>
            <li><strong>Trigger</strong> là kỹ năng chính: edge, pulse width, protocol trigger, single shot.</li>
            <li>Probe x10, kẹp mass ngắn nhất có thể — dây mass dài tạo ringing giả.</li>
            <li>Băng thông scope ≥ 3–5 lần tần số tín hiệu (tính theo thời gian cạnh).</li>
            <li>Đo sụt nguồn khi bật WiFi/4G/motor — nguyên nhân của nhiều lỗi reset "ngẫu nhiên".</li>
          </ul>`,
        },
        {
          id: 'multimeter-power',
          label: 'Multimeter & đo dòng',
          summary: 'Đo điện áp, thông mạch, dòng tiêu thụ.',
          details: `<ul>
            <li>Kiểm tra nguồn từng rail trước khi nghi ngờ firmware.</li>
            <li>Đo dòng sleep cần thiết bị chuyên dụng (Power Profiler, Joulescope) vì dải µA–A.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'jtag-swd',
      label: 'JTAG / SWD',
      summary: 'Debug trực tiếp trên chip.',
      posts: ['debug-jtag-swd-openocd-gdb'],
      details: `<ul>
        <li>Probe: J-Link, ST-Link, CMSIS-DAP; phần mềm: OpenOCD, pyOCD, J-Link GDB server.</li>
        <li>Breakpoint, watchpoint (dừng khi biến bị ghi), xem thanh ghi ngoại vi.</li>
        <li>HardFault: đọc stacked PC/LR và thanh ghi CFSR/HFSR để biết lỗi gì, ở đâu.</li>
        <li>SWO/ITM, RTT: in log tốc độ cao mà không cần UART.</li>
      </ul>`,
    },
    {
      id: 'gdb',
      label: 'GDB & core dump',
      summary: 'Debug crash userspace.',
      details: `<pre><code>gdb-multiarch ./app core
(gdb) bt full
(gdb) thread apply all bt</code></pre>
      <ul>
        <li>Giữ binary có symbol cho mỗi release.</li>
        <li><code>gdbserver :2345 ./app</code> trên board, <code>target remote</code> từ PC.</li>
      </ul>`,
    },
    {
      id: 'kernel-debug',
      label: 'Kernel debug',
      summary: 'Panic, oops, ftrace, pstore.',
      posts: ['debug-kernel-panic-va-loi-emmc'],
      details: `<ul>
        <li><code>pstore/ramoops</code> giữ log qua reboot.</li>
        <li><code>decode_stacktrace.sh</code> với vmlinux đúng bản build.</li>
        <li><code>ftrace</code>/<code>trace-cmd</code> xem latency, scheduling, IRQ.</li>
        <li><code>dynamic_debug</code> bật log driver lúc chạy.</li>
      </ul>`,
    },
    {
      id: 'perf',
      label: 'Hiệu năng & bộ nhớ',
      summary: 'perf, strace, valgrind, heaptrack.',
      details: `<ul>
        <li><code>perf top</code>/<code>perf record</code> tìm điểm nóng CPU.</li>
        <li><code>strace -f -tt</code> xem process chờ gì.</li>
        <li>Rò rỉ: theo dõi RSS dài ngày; Valgrind/ASan/heaptrack trên host.</li>
        <li>Ghi số liệu trước/sau mỗi tối ưu.</li>
      </ul>`,
    },
    {
      id: 'intermittent',
      label: 'Lỗi chập chờn',
      summary: 'Phương pháp cho lỗi không tái hiện được.',
      details: `<ol>
        <li>Thu thập: version, uptime, môi trường, log trước lỗi — trên nhiều thiết bị.</li>
        <li>Tìm điểm chung: lô phần cứng, nhiệt độ, cấu hình, thời điểm.</li>
        <li>Tăng tần suất: stress test, nhiệt, cắt điện, giảm tài nguyên.</li>
        <li>Thêm instrumentation, giữ giả thuyết có thể bác bỏ.</li>
        <li>Sau khi sửa: chứng minh bằng thời gian chạy dài hơn chu kỳ lỗi cũ.</li>
      </ol>`,
    },
  ],
};
