import type { BrainNode } from './types';

export const rtos: BrainNode = {
  id: 'rtos',
  label: 'Bare-metal & RTOS',
  summary: 'Superloop, event loop, scheduler, Zephyr, FreeRTOS.',
  details: `<p>Câu hỏi đầu tiên không phải "dùng RTOS nào?" mà là <strong>"có cần RTOS không?"</strong>. Nhiều sản phẩm chạy tốt nhất với một luồng duy nhất được thiết kế cẩn thận.</p>`,
  children: [
    {
      id: 'single-thread',
      label: 'Single thread',
      summary: 'Superloop và event loop — đơn giản là sức mạnh.',
      posts: ['single-thread-event-loop'],
      children: [
        {
          id: 'superloop',
          label: 'Superloop',
          summary: 'while(1) + polling + ngắt.',
          details: `<pre><code>int main(void) {
  hw_init();
  for (;;) {
    sensors_poll();
    protocol_process();
    ui_update();
    wdt_kick();
    __WFI();   // ngủ tới khi có ngắt
  }
}</code></pre>
          <ul>
            <li>Ưu: dễ hiểu, dễ debug, không có race condition giữa các task.</li>
            <li>Nhược: một hàm chạy lâu làm trễ cả vòng lặp → mọi hàm phải <strong>non-blocking</strong>.</li>
          </ul>`,
        },
        {
          id: 'event-loop',
          label: 'Event loop & reactor',
          summary: 'epoll/libuv/sd-event trên Linux, event queue trên MCU.',
          details: `<ul>
            <li>Một luồng chờ nhiều nguồn sự kiện (socket, timer, UART, signal) bằng <code>epoll</code>/<code>poll</code>.</li>
            <li>Mỗi handler xử lý nhanh rồi trả quyền; việc nặng đẩy sang worker thread hoặc chia nhỏ.</li>
            <li>Trạng thái được giữ trong state machine thay vì trên stack của thread.</li>
            <li>Không cần mutex cho dữ liệu chỉ loop truy cập → loại bỏ cả lớp bug.</li>
          </ul>`,
          posts: ['single-thread-event-loop'],
        },
        {
          id: 'state-machine',
          label: 'State machine',
          summary: 'Cách tổ chức logic không block.',
          details: `<ul>
            <li>Bảng (state, event) → (action, next state). Vẽ UML state diagram trước khi code.</li>
            <li>Hierarchical state machine (HSM) cho logic phức tạp — trạng thái con kế thừa xử lý của cha.</li>
            <li>Log mọi chuyển trạng thái: debug ngoài thực tế dễ hơn hẳn.</li>
          </ul>`,
          related: ['patterns'],
        },
      ],
    },
    {
      id: 'scheduling',
      label: 'Scheduling',
      summary: 'Preemptive, priority, time slicing.',
      children: [
        {
          id: 'priority',
          label: 'Priority & preemption',
          summary: 'Task ưu tiên cao luôn chạy trước.',
          details: `<ul>
            <li>Rate-monotonic: chu kỳ ngắn hơn → ưu tiên cao hơn.</li>
            <li>Task ưu tiên cao không được chạy vòng lặp bận — sẽ "bỏ đói" các task khác.</li>
            <li>Đo CPU load từng task (runtime stats) để biết còn bao nhiêu headroom.</li>
          </ul>`,
        },
        {
          id: 'priority-inversion',
          label: 'Priority inversion',
          summary: 'Task thấp giữ mutex, task cao phải chờ.',
          details: `<p>Task L giữ mutex, task H chờ mutex, task M (không liên quan) chiếm CPU → H bị chặn vô thời hạn. Lỗi nổi tiếng trên Mars Pathfinder.</p>
          <ul><li>Giải pháp: mutex có <strong>priority inheritance</strong> (Zephyr, FreeRTOS mutex đều hỗ trợ; semaphore thì không).</li>
          <li>Giữ critical section ngắn nhất có thể.</li></ul>`,
        },
        {
          id: 'sync-primitives',
          label: 'Mutex, semaphore, queue',
          summary: 'Chọn đúng công cụ đồng bộ.',
          details: `<ul>
            <li><strong>Mutex</strong>: bảo vệ tài nguyên, có owner, có priority inheritance.</li>
            <li><strong>Semaphore</strong>: báo hiệu sự kiện (ISR → task).</li>
            <li><strong>Message queue</strong>: truyền dữ liệu + đồng bộ — thường là lựa chọn an toàn nhất.</li>
            <li>Deadlock: luôn lấy nhiều lock theo cùng một thứ tự.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'zephyr',
      label: 'Zephyr RTOS',
      summary: 'RTOS hiện đại mang tư duy Linux xuống MCU.',
      posts: ['zephyr-rtos-cho-nguoi-den-tu-embedded-linux'],
      children: [
        {
          id: 'zephyr-dt',
          label: 'Devicetree & Kconfig',
          summary: 'Phần cứng mô tả bằng DT, tính năng bật bằng Kconfig.',
          details: `<ul>
            <li>Board file <code>.dts</code> + overlay <code>app.overlay</code> cho từng ứng dụng.</li>
            <li>Khác Linux: DT được <strong>xử lý lúc build</strong> thành macro C, không parse lúc chạy.</li>
            <li>Lấy thiết bị: <code>DEVICE_DT_GET(DT_NODELABEL(i2c1))</code>; luôn kiểm tra <code>device_is_ready()</code>.</li>
            <li><code>prj.conf</code> chứa Kconfig: <code>CONFIG_GPIO=y</code>, <code>CONFIG_LOG=y</code>...</li>
          </ul>
          <pre><code>&amp;i2c1 {
  status = "okay";
  sensor: bme280@76 { compatible = "bosch,bme280"; reg = &lt;0x76&gt;; };
};</code></pre>`,
        },
        {
          id: 'zephyr-west',
          label: 'west & build',
          summary: 'Quản lý workspace, build, flash, debug.',
          details: `<pre><code>west init -m https://github.com/zephyrproject-rtos/zephyr zp
cd zp && west update
west build -b nrf52840dk/nrf52840 app -p
west flash
west debug</code></pre>
          <p>Manifest <code>west.yml</code> pin version của Zephyr và module — tương tự repo manifest của Yocto.</p>`,
        },
        {
          id: 'zephyr-kernel',
          label: 'Kernel services',
          summary: 'Thread, workqueue, k_msgq, k_timer, k_poll.',
          details: `<ul>
            <li><code>K_THREAD_DEFINE</code> tạo thread tĩnh — stack cấp phát lúc build, không phân mảnh heap.</li>
            <li><strong>Workqueue</strong> (<code>k_work</code>): cách chuẩn để đẩy việc từ ISR ra ngữ cảnh thread.</li>
            <li><code>k_msgq</code>, <code>k_fifo</code>, <code>k_sem</code>, <code>k_mutex</code> (có priority inheritance).</li>
            <li>Cooperative thread (priority âm) không bị preempt bởi thread khác.</li>
          </ul>`,
        },
        {
          id: 'zephyr-subsys',
          label: 'Subsystems',
          summary: 'Logging, shell, settings, BLE, MCUboot.',
          details: `<ul>
            <li><code>LOG_MODULE_REGISTER</code> + backend UART/RTT; deferred logging không làm chậm ISR.</li>
            <li>Shell qua UART: gõ lệnh debug trực tiếp trên thiết bị.</li>
            <li>Settings + NVS/ZMS: lưu cấu hình bền vững trên flash.</li>
            <li>Bluetooth LE stack đầy đủ, networking (IPv6, Thread, MQTT).</li>
            <li><strong>MCUboot</strong> + mcumgr: bootloader có ký ảnh và swap để OTA an toàn.</li>
          </ul>`,
          related: ['ota', 'secure-boot'],
        },
      ],
    },
    {
      id: 'freertos',
      label: 'FreeRTOS',
      summary: 'Kernel nhỏ gọn, phổ biến nhất.',
      details: `<ul>
        <li>Chỉ là kernel: task, queue, semaphore, timer — driver và stack phải tự tích hợp (hoặc dùng SDK của hãng chip).</li>
        <li><code>configASSERT</code>, stack overflow hook, malloc failed hook — bật hết khi phát triển.</li>
        <li>Hàm gọi từ ISR phải có hậu tố <code>FromISR</code> và xử lý <code>xHigherPriorityTaskWoken</code>.</li>
        <li>Kiểm tra stack còn lại: <code>uxTaskGetStackHighWaterMark()</code>.</li>
      </ul>`,
    },
    {
      id: 'timers-watchdog',
      label: 'Timer & watchdog',
      summary: 'Đo thời gian và tự hồi phục.',
      posts: ['thiet-ke-watchdog-dung-cach'],
      details: `<ul>
        <li>Không so sánh tick trực tiếp khi có thể tràn: dùng <code>(int32_t)(now - deadline) &gt;= 0</code>.</li>
        <li>Watchdog chỉ được kick khi <strong>mọi task quan trọng</strong> đều báo còn sống — không kick trong timer ISR.</li>
        <li>Lưu lý do reset (watchdog, brown-out, software) và gửi về server.</li>
      </ul>`,
    },
  ],
};
