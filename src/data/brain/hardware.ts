import type { BrainNode } from './types';

export const hardware: BrainNode = {
  id: 'hardware',
  label: 'Nền tảng phần cứng',
  summary: 'Hiểu con chip mình đang lập trình: CPU, bộ nhớ, bus, ngắt, DMA, clock, nguồn.',
  details: `<p>Khác biệt lớn nhất giữa lập trình viên nhúng giỏi và trung bình: người giỏi <strong>hình dung được điều gì đang xảy ra trên silicon</strong> khi một dòng code chạy. Không cần thiết kế mạch, nhưng phải đọc được schematic và datasheet.</p>`,
  children: [
    {
      id: 'mcu-mpu',
      label: 'MCU vs MPU / SoC',
      summary: 'Khi nào dùng vi điều khiển + RTOS, khi nào cần Linux.',
      details: `<table><tr><th></th><th>MCU</th><th>MPU / SoC</th></tr>
        <tr><td>Ví dụ</td><td>Cortex-M, ESP32, RISC-V nhỏ</td><td>Cortex-A, Rockchip, i.MX, Jetson</td></tr>
        <tr><td>Bộ nhớ</td><td>Flash + SRAM trong chip (KB–vài MB)</td><td>DDR ngoài, eMMC/NAND (GB)</td></tr>
        <tr><td>MMU</td><td>Không (có thể có MPU)</td><td>Có → chạy Linux</td></tr>
        <tr><td>Khởi động</td><td>ms</td><td>giây</td></tr>
        <tr><td>Real-time</td><td>Cứng, dễ đảm bảo</td><td>Khó (cần PREEMPT_RT hoặc core phụ)</td></tr></table>
        <p>Sản phẩm hiện đại hay kết hợp cả hai: SoC chạy Linux cho UI/mạng/OTA, MCU phụ lo phần thời gian thực (motor, cảm biến, radio).</p>`,
    },
    {
      id: 'memory-map',
      label: 'Memory map & bus',
      summary: 'Mọi ngoại vi chỉ là một vùng địa chỉ.',
      children: [
        {
          id: 'mmio',
          label: 'Memory-mapped I/O',
          summary: 'Thanh ghi ngoại vi nằm trên bus như bộ nhớ.',
          details: `<ul>
            <li>Ghi vào địa chỉ <code>0x4002_0014</code> = điều khiển chân GPIO. Đọc/ghi thanh ghi phải qua con trỏ <code>volatile</code>.</li>
            <li>Một số thanh ghi có side-effect khi đọc (đọc để xoá cờ) — đừng đọc "cho vui" trong debugger.</li>
            <li>Read-modify-write trên thanh ghi dùng chung không atomic → dùng thanh ghi set/clear (BSRR) hoặc tắt ngắt.</li>
          </ul>`,
          related: ['volatile'],
        },
        {
          id: 'bus-matrix',
          label: 'Bus matrix (AHB/APB/AXI)',
          summary: 'Ai được truy cập ai, với tốc độ nào.',
          details: `<ul>
            <li>CPU, DMA, USB, Ethernet đều là "master" tranh nhau bus.</li>
            <li>Ngoại vi chậm nằm trên APB sau bridge — mỗi lần truy cập tốn nhiều chu kỳ.</li>
            <li>Không phải vùng RAM nào DMA cũng truy cập được (ví dụ CCM/DTCM trên STM32) — đọc kỹ bus matrix trong reference manual.</li>
          </ul>`,
        },
        {
          id: 'cache',
          label: 'Cache & alignment',
          summary: 'Nhanh hơn nhưng phải hiểu để không bị cắn.',
          details: `<ul>
            <li>Cache line thường 32/64 byte. Buffer DMA nên align và có kích thước bội số cache line.</li>
            <li>Truy cập không align: chậm trên một số core, <strong>fault</strong> trên core khác.</li>
            <li>False sharing: hai biến của hai thread nằm chung một cache line → hiệu năng tụt bí ẩn.</li>
          </ul>`,
          related: ['dma-cache'],
        },
      ],
    },
    {
      id: 'interrupts',
      label: 'Ngắt (Interrupt)',
      summary: 'Cách phần cứng "gọi" phần mềm.',
      posts: ['quy-tac-viet-isr'],
      children: [
        {
          id: 'nvic',
          label: 'NVIC & priority',
          summary: 'Ưu tiên, preemption, nested interrupt.',
          details: `<ul>
            <li>Trên Cortex-M, số priority <strong>nhỏ hơn = ưu tiên cao hơn</strong>. Lỗi kinh điển khi cấu hình RTOS.</li>
            <li>Chia priority thành group (preempt) và sub-priority.</li>
            <li>RTOS thường cấm gọi API trong ISR có priority cao hơn <code>configMAX_SYSCALL_INTERRUPT_PRIORITY</code>.</li>
          </ul>`,
        },
        {
          id: 'isr-rules',
          label: 'Quy tắc viết ISR',
          summary: 'Ngắn, không block, không cấp phát.',
          details: `<ul>
            <li>ISR chỉ ghi nhận sự kiện + đẩy dữ liệu vào queue/ring buffer; xử lý nặng để task/bottom-half.</li>
            <li>Không <code>printf</code>, không <code>malloc</code>, không mutex.</li>
            <li>Xoá cờ ngắt đúng chỗ — xoá muộn trên bus chậm có thể gây ngắt lặp lại (cần đọc lại thanh ghi để "flush" ghi).</li>
            <li>Biến chia sẻ giữa ISR và main: <code>volatile</code> + vùng critical section hoặc atomic.</li>
          </ul>`,
          posts: ['quy-tac-viet-isr', 'ring-buffer-lock-free-isr'],
        },
        {
          id: 'latency',
          label: 'Interrupt latency & jitter',
          summary: 'Đo bằng GPIO + oscilloscope, đừng đoán.',
          details: `<p>Toggle một GPIO khi vào/ra ISR rồi đo trên oscilloscope: thấy ngay latency, thời gian thực thi và jitter. Những thứ làm latency xấu đi: vùng tắt ngắt dài, flash wait-state, cache miss, ISR khác ưu tiên cao hơn.</p>`,
          related: ['oscilloscope'],
        },
      ],
    },
    {
      id: 'dma',
      label: 'DMA',
      summary: 'Chuyển dữ liệu không cần CPU.',
      posts: ['dma-va-cache-coherency'],
      children: [
        {
          id: 'dma-basics',
          label: 'Mode & cấu hình',
          summary: 'Memory↔peripheral, normal/circular, burst.',
          details: `<ul>
            <li>Ba hướng: peripheral→memory (ADC, UART RX), memory→peripheral (SPI TX, DAC), memory→memory.</li>
            <li><strong>Circular mode</strong> + ngắt half/full transfer = nhận dữ liệu liên tục không mất mẫu.</li>
            <li>Chọn đúng data width (byte/half/word) cho cả hai đầu; sai width = dữ liệu "lạ".</li>
            <li>Burst giúp tăng băng thông nhưng có yêu cầu align.</li>
          </ul>`,
        },
        {
          id: 'dma-double',
          label: 'Double buffering',
          summary: 'CPU xử lý buffer A trong khi DMA ghi buffer B.',
          details: `<p>Mẫu thiết kế cho audio, ADC, camera: DMA ghi vào một nửa, CPU xử lý nửa kia, đổi vai ở mỗi ngắt half/complete. Điều kiện sống còn: <strong>thời gian xử lý một nửa &lt; thời gian DMA ghi đầy nửa còn lại</strong> — có biên an toàn.</p>`,
        },
        {
          id: 'dma-cache',
          label: 'Cache coherency',
          summary: 'Lỗi DMA khó nhất trên Cortex-M7/A.',
          details: `<ul>
            <li>DMA ghi thẳng RAM, CPU đọc từ cache → thấy dữ liệu cũ. Phải <strong>invalidate</strong> trước khi đọc.</li>
            <li>CPU ghi vào cache, DMA đọc RAM → gửi dữ liệu cũ. Phải <strong>clean</strong> trước khi start DMA.</li>
            <li>Buffer không align cache line: invalidate có thể xoá luôn dữ liệu của biến nằm cạnh.</li>
            <li>Giải pháp khác: đặt buffer DMA vào vùng non-cacheable bằng MPU.</li>
            <li>Trên Linux: dùng DMA API (<code>dma_map_single</code>, <code>dma_alloc_coherent</code>) — không tự xử lý cache.</li>
          </ul>`,
          posts: ['dma-va-cache-coherency'],
        },
      ],
    },
    {
      id: 'clock-power',
      label: 'Clock & nguồn',
      summary: 'PLL, clock tree, low power mode.',
      details: `<ul>
        <li>Ngoại vi "không chạy" — 50% là quên bật clock cho nó.</li>
        <li>Clock tree quyết định baudrate UART, tốc độ SPI, độ chính xác timer. Sai PLL = mọi thứ sai theo.</li>
        <li>Low power: sleep / stop / standby — mỗi mode mất những gì (RAM, ngoại vi, wake-up source).</li>
        <li>Đo dòng tiêu thụ thực tế bằng power analyzer hoặc điện trở shunt + oscilloscope; datasheet chỉ là điều kiện lý tưởng.</li>
        <li>Brown-out reset: cấu hình ngưỡng để chip không chạy "nửa tỉnh" khi điện áp sụt.</li>
      </ul>`,
    },
    {
      id: 'datasheet',
      label: 'Đọc datasheet & schematic',
      summary: 'Kỹ năng bị đánh giá thấp nhất.',
      posts: ['doc-datasheet-va-schematic'],
      details: `<ul>
        <li>Datasheet (điện, chân, timing) ≠ Reference manual (thanh ghi) ≠ Errata (lỗi silicon) — <strong>luôn đọc errata</strong>.</li>
        <li>Timing diagram: setup/hold time, tần số tối đa, cạnh lấy mẫu.</li>
        <li>Schematic: tìm pull-up/pull-down, level shifter, chân strap ảnh hưởng boot mode, nguồn cấp cho từng khối.</li>
        <li>Absolute maximum ratings không phải điều kiện hoạt động.</li>
      </ul>`,
    },
  ],
};
