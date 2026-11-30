// Dữ liệu mind map cho tab "My brain".
// Mỗi node: label (hiển thị trên sơ đồ), summary (1 dòng), details (HTML hiển thị khi click), children.
// Thêm kiến thức mới: chỉ cần thêm object vào đúng nhánh.
export interface BrainNode {
  id: string;
  label: string;
  summary?: string;
  details?: string;
  related?: string[]; // id các node liên quan
  children?: BrainNode[];
}

export const BRAIN: BrainNode = {
  id: 'root',
  label: "Kien's Brain",
  summary: 'Bản đồ kiến thức cá nhân — embedded software, Linux, IoT và cách làm sản phẩm.',
  details: `
    <p>Đây là nơi mình tổng hợp những gì đã học và dùng thực tế qua các dự án smart home hub, AI camera hub và thiết bị gia dụng sản xuất hàng loạt.</p>
    <ul>
      <li>Click vào một node để xem chi tiết.</li>
      <li>Click dấu <code>+</code>/<code>−</code> để mở hoặc thu gọn nhánh.</li>
      <li>Kéo để di chuyển, cuộn chuột hoặc dùng nút để zoom.</li>
    </ul>`,
  children: [
    {
      id: 'linux',
      label: 'Embedded Linux',
      summary: 'Build, boot, port và vận hành Linux trên board nhúng.',
      details: `<p>Nền tảng của hầu hết sản phẩm mình làm: từ hub smart home trên ARM đến AI box trên NanoPi R6S và Jetson Nano.</p>
        <p>Tư duy cốt lõi: <strong>mọi thứ phải tái lập được</strong> (reproducible build), <strong>boot phải chịu được mất điện</strong>, và <strong>log phải còn khi thiết bị chết</strong>.</p>`,
      children: [
        {
          id: 'build-systems',
          label: 'Yocto / Buildroot / OpenWRT',
          summary: 'Chọn và dùng build system cho từng loại sản phẩm.',
          details: `<ul>
            <li><strong>Buildroot</strong>: đơn giản, build nhanh, image nhỏ — hợp với sản phẩm cố định, ít package.</li>
            <li><strong>Yocto</strong>: layer/recipe linh hoạt, quản lý được nhiều biến thể phần cứng, nhưng learning curve cao và build lâu — nên có sstate-cache dùng chung.</li>
            <li><strong>OpenWRT</strong>: mạnh khi thiết bị là router/gateway (network stack, opkg, UCI config).</li>
          </ul>
          <p>Nguyên tắc: pin version toolchain + layer, đưa config vào git, build trong Docker để ai cũng ra cùng một image.</p>
          <pre><code>bitbake-layers show-layers
bitbake core-image-minimal -c populate_sdk</code></pre>`,
        },
        {
          id: 'cross-compile',
          label: 'Cross compile & CMake',
          summary: 'Toolchain file, sysroot, và cấu trúc project C/C++.',
          details: `<ul>
            <li>Tách <code>toolchain.cmake</code> khỏi <code>CMakeLists.txt</code> để cùng code build được cho host (chạy unit test) và target.</li>
            <li>Dùng <code>CMAKE_SYSROOT</code> và <code>CMAKE_FIND_ROOT_PATH_MODE_*</code> để không vô tình link nhầm thư viện của máy host.</li>
            <li>Bật <code>-Wall -Wextra -Werror</code> sớm; sửa warning lúc code còn nhỏ rẻ hơn nhiều.</li>
          </ul>
          <pre><code>set(CMAKE_SYSTEM_NAME Linux)
set(CMAKE_SYSTEM_PROCESSOR aarch64)
set(CMAKE_C_COMPILER aarch64-linux-gnu-gcc)
set(CMAKE_CXX_COMPILER aarch64-linux-gnu-g++)
set(CMAKE_FIND_ROOT_PATH_MODE_PROGRAM NEVER)
set(CMAKE_FIND_ROOT_PATH_MODE_LIBRARY ONLY)</code></pre>`,
        },
        {
          id: 'boot-kernel',
          label: 'Bootloader & Kernel',
          summary: 'U-Boot, device tree, kernel config, driver GPIO.',
          details: `<ul>
            <li>Chuỗi boot: ROM → SPL → U-Boot → kernel + device tree → init → services.</li>
            <li><strong>Device tree</strong> mô tả phần cứng; thay đổi chân GPIO, UART, I2C thường chỉ cần sửa DTS thay vì driver.</li>
            <li>GPIO từ userspace: dùng <code>libgpiod</code> (character device) thay vì sysfs đã deprecated.</li>
            <li>Giữ kernel config dưới dạng <code>defconfig</code> trong git, tránh sửa tay <code>.config</code>.</li>
          </ul>`,
          related: ['kernel-panic'],
        },
        {
          id: 'porting',
          label: 'Board porting',
          summary: 'Đưa OS lên NanoPi R6S, Jetson Nano, Samsung Artik.',
          details: `<p>Checklist mình hay dùng khi port Linux lên board mới:</p>
          <ol>
            <li>Console UART chạy được trước tiên — không có log thì không debug được gì.</li>
            <li>Boot từ eMMC/SD ổn định, phân vùng rõ ràng (boot, rootfs A/B, data).</li>
            <li>Mạng (Ethernet/WiFi), RTC, watchdog.</li>
            <li>Ngoại vi riêng của sản phẩm: module 4G, radio Zigbee/Z-Wave, camera, GPU/NPU.</li>
            <li>Stress test nhiệt độ, mất điện đột ngột, chạy dài ngày.</li>
          </ol>
          <p>Khi mainboard cũ end-of-life, bài toán là port toàn bộ stack sang SoC mới mà <em>không</em> làm thay đổi hành vi với hàng nghìn thiết bị đang chạy ngoài thực tế.</p>`,
        },
        {
          id: 'emmc',
          label: 'Storage & eMMC',
          summary: 'Phân tích và phòng tránh lỗi eMMC trên thiết bị nhúng.',
          details: `<ul>
            <li>eMMC hỏng chủ yếu do <strong>write amplification</strong>: log ghi liên tục, SQLite fsync nhiều, swap.</li>
            <li>Kiểm tra sức khỏe qua <code>mmc extcsd read /dev/mmcblk0</code> (Life Time Estimation, Pre-EOL info).</li>
            <li>Giảm ghi: log vào tmpfs/ring buffer rồi gom định kỳ, mount <code>noatime</code>, rootfs read-only, gom batch ghi DB.</li>
            <li>Mất điện giữa lúc ghi: dùng filesystem có journal, ghi file theo kiểu write-temp → fsync → rename.</li>
          </ul>`,
          related: ['ota'],
        },
      ],
    },
    {
      id: 'cpp',
      label: 'C/C++ & Clean code',
      summary: 'Viết code nhúng an toàn, dễ đọc, dễ test.',
      details: `<p>Code chạy trên thiết bị của khách hàng nhiều năm liền, sửa lỗi qua OTA rất tốn kém — nên chất lượng code là tính năng chứ không phải chuyện thẩm mỹ.</p>`,
      children: [
        {
          id: 'modern-cpp',
          label: 'Modern C++',
          summary: 'RAII, smart pointer, move semantics trong môi trường hạn chế.',
          details: `<ul>
            <li><strong>RAII</strong> cho mọi tài nguyên: file descriptor, socket, mutex, handle GStreamer.</li>
            <li><code>std::unique_ptr</code> mặc định; chỉ dùng <code>shared_ptr</code> khi ownership thực sự chia sẻ.</li>
            <li>Tránh cấp phát động trong vòng lặp nóng; dùng buffer cấp phát trước.</li>
            <li><code>enum class</code>, <code>constexpr</code>, <code>std::optional</code> giúp loại bỏ nhiều lỗi ngay khi biên dịch.</li>
          </ul>
          <pre><code>struct Fd {
  explicit Fd(int fd) : fd_(fd) {}
  ~Fd() { if (fd_ >= 0) ::close(fd_); }
  Fd(const Fd&) = delete;
  Fd(Fd&& o) noexcept : fd_(std::exchange(o.fd_, -1)) {}
  int get() const { return fd_; }
private:
  int fd_;
};</code></pre>`,
        },
        {
          id: 'patterns',
          label: 'Design patterns',
          summary: 'State machine, observer, command — các pattern hay dùng nhất ở embedded.',
          details: `<ul>
            <li><strong>State machine</strong>: chu trình giặt/sấy, trạng thái kết nối, tiến trình OTA. Vẽ bằng UML state diagram trước khi code.</li>
            <li><strong>Observer / pub-sub</strong>: sự kiện thiết bị → automation rule → notification.</li>
            <li><strong>Command</strong>: hàng đợi lệnh xuống thiết bị Zigbee/Z-Wave, có retry và timeout.</li>
            <li><strong>Adapter</strong>: gom nhiều hãng camera (Hikvision, Dahua) về một interface chung.</li>
          </ul>`,
        },
        {
          id: 'secure-coding',
          label: 'Secure coding',
          summary: 'Phòng lỗi bộ nhớ và lỗ hổng ở thiết bị kết nối mạng.',
          details: `<ul>
            <li>Không tin dữ liệu từ mạng: kiểm tra độ dài, dùng <code>snprintf</code>, tránh <code>strcpy</code>/<code>sprintf</code>.</li>
            <li>Bật <code>-fstack-protector-strong</code>, <code>-D_FORTIFY_SOURCE=2</code>, PIE, RELRO.</li>
            <li>Chạy AddressSanitizer/UBSan khi test trên host.</li>
            <li>Service chạy với user riêng, quyền tối thiểu; tắt SSH bằng mật khẩu trên bản production.</li>
            <li>Firmware OTA luôn được ký và kiểm tra chữ ký trước khi cài.</li>
          </ul>`,
          related: ['ota'],
        },
        {
          id: 'testing',
          label: 'Unit testing',
          summary: 'Test logic trên host, mock phần cứng.',
          details: `<ul>
            <li>Tách logic nghiệp vụ khỏi I/O phần cứng bằng interface → chạy test trên PC, nhanh và chạy được trong CI.</li>
            <li>GoogleTest + GoogleMock cho C++; với C thuần có thể dùng Unity/CMock.</li>
            <li>Ưu tiên test cho: parser giao thức, state machine, rule engine, logic OTA.</li>
          </ul>`,
        },
        {
          id: 'style-guide',
          label: 'Coding style guide',
          summary: 'Bài học khi viết style guide cho cả team.',
          details: `<ul>
            <li>Style guide tốt giải thích <em>vì sao</em>, không chỉ liệt kê luật.</li>
            <li>Mỗi luật kèm ví dụ nên/không nên.</li>
            <li>Tự động hóa tối đa (formatter, linter) để review tập trung vào logic.</li>
            <li>Bắt đầu với số ít luật quan trọng nhất (đặt tên, xử lý lỗi, cấu trúc module), mở rộng dần theo feedback.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'iot',
      label: 'IoT & Connectivity',
      summary: 'Các giao thức kết nối thiết bị smart home.',
      details: `<p>Một hub smart home phải nói được nhiều "ngôn ngữ" cùng lúc và giữ ổn định với hàng trăm thiết bị.</p>`,
      children: [
        {
          id: 'zigbee',
          label: 'Zigbee',
          summary: 'Mesh 2.4GHz, cluster, binding, group.',
          details: `<ul>
            <li>Mạng mesh: Coordinator, Router (thiết bị cắm điện), End device (pin, ngủ).</li>
            <li>Mô hình ZCL: Endpoint → Cluster (OnOff, LevelControl, ColorControl...) → Attribute / Command.</li>
            <li><strong>Binding</strong>: công tắc điều khiển đèn trực tiếp, không cần qua hub → vẫn chạy khi hub mất mạng.</li>
            <li><strong>Group</strong>: một lệnh multicast cho cả nhóm thay vì N lệnh unicast — giảm tải mạng rất nhiều.</li>
            <li>Nhiễu với WiFi 2.4GHz: chọn channel 15/20/25 để tránh trùng với WiFi channel 1/6/11.</li>
          </ul>`,
        },
        {
          id: 'zwave',
          label: 'Z-Wave',
          summary: 'Sub-GHz, ít nhiễu, chứng nhận chặt.',
          details: `<ul>
            <li>Chạy dải sub-GHz (868/908 MHz tùy vùng) → xuyên tường tốt, ít nhiễu với WiFi.</li>
            <li>Mỗi mạng có Home ID; node được inclusion/exclusion qua controller.</li>
            <li>Command class tương tự khái niệm cluster bên Zigbee.</li>
            <li>S2 security cho các thiết bị quan trọng như khóa cửa.</li>
          </ul>`,
        },
        {
          id: 'ble',
          label: 'Bluetooth / BLE',
          summary: 'GATT, provisioning, BLE mesh.',
          details: `<ul>
            <li>GATT: Service → Characteristic → Descriptor; read/write/notify.</li>
            <li>Hay dùng để <strong>provisioning</strong>: app điện thoại gửi thông tin WiFi cho thiết bị lần đầu.</li>
            <li>Trên Linux dùng BlueZ qua D-Bus.</li>
          </ul>`,
        },
        {
          id: 'mqtt',
          label: 'MQTT',
          summary: 'Pub/sub nhẹ giữa thiết bị và cloud.',
          details: `<ul>
            <li>QoS 0/1/2: chọn QoS 1 cho phần lớn sự kiện, xử lý trùng lặp ở phía nhận (idempotent).</li>
            <li><strong>Retained message</strong> cho trạng thái mới nhất; <strong>Last Will</strong> để báo thiết bị offline.</li>
            <li>Thiết kế topic theo dạng <code>home/{hubId}/device/{id}/state</code>, tránh wildcard quá rộng.</li>
            <li>Luôn chạy trên TLS, mỗi thiết bị có credential riêng.</li>
          </ul>`,
        },
        {
          id: 'lte',
          label: 'WiFi & 4G LTE',
          summary: 'Module SIMCOM, failover mạng.',
          details: `<ul>
            <li>Module 4G (SIMCOM) điều khiển qua AT command; dữ liệu qua PPP hoặc QMI/ECM tùy module.</li>
            <li><strong>Failover</strong>: Ethernet/WiFi → 4G khi mất mạng chính, kiểm tra bằng health-check thực sự (ping/HTTP) chứ không chỉ link up.</li>
            <li>Theo dõi tín hiệu (<code>AT+CSQ</code>), tự reset module khi bị treo.</li>
            <li>Tiết kiệm data 4G: nén payload, giảm tần suất đồng bộ.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'arch',
      label: 'System architecture',
      summary: 'Thiết kế hệ thống phần mềm trên thiết bị.',
      details: `<p>Thiết bị nhúng hiện đại giống một server nhỏ: nhiều service, database, kết nối cloud và cập nhật từ xa.</p>`,
      children: [
        {
          id: 'microservice',
          label: 'Microservices on device',
          summary: 'Tách monolith thành các service độc lập trên hub.',
          details: `<ul>
            <li>Mỗi service một trách nhiệm: zigbee-service, zwave-service, automation, cloud-bridge, ota-agent...</li>
            <li>Lợi ích: một service crash không kéo cả hệ thống, cập nhật từng phần, team làm song song.</li>
            <li>Chi phí: tốn RAM hơn, phải thiết kế IPC và quản lý version giữa các service.</li>
            <li>Dùng systemd (hoặc supervisor) để giám sát và tự khởi động lại; đặt giới hạn tài nguyên bằng cgroup.</li>
          </ul>`,
          related: ['ipc'],
        },
        {
          id: 'ipc',
          label: 'IPC & REST/JSON',
          summary: 'Giao tiếp giữa các service.',
          details: `<ul>
            <li>Unix domain socket, D-Bus, hoặc local MQTT broker làm message bus.</li>
            <li>Định dạng message có version (<code>"v": 2</code>) để nâng cấp từng service mà không vỡ tương thích.</li>
            <li>REST/HTTPS cho API cục bộ với app và với cloud.</li>
            <li>JSON dễ debug; khi cần tối ưu băng thông có thể chuyển sang CBOR/Protobuf.</li>
          </ul>`,
        },
        {
          id: 'ota',
          label: 'OTA update',
          summary: 'Cập nhật firmware an toàn cho thiết bị ngoài thực tế.',
          details: `<ul>
            <li><strong>A/B partition</strong>: ghi bản mới vào slot không dùng, đổi slot khi boot, tự rollback nếu boot thất bại.</li>
            <li><strong>Ký firmware</strong> và kiểm tra chữ ký + checksum trước khi cài.</li>
            <li>Tải resume được, chịu được mạng chập chờn và mất điện ở bất kỳ bước nào.</li>
            <li><strong>Staged rollout</strong>: 1% → 10% → 100%, theo dõi crash rate trước khi mở rộng.</li>
            <li>Health check sau khi cập nhật: chỉ "commit" bản mới khi các service chính đã chạy ổn.</li>
          </ul>`,
          related: ['emmc', 'secure-coding'],
        },
        {
          id: 'database',
          label: 'SQLite & NoSQL',
          summary: 'Lưu cấu hình, rule và lịch sử trên thiết bị.',
          details: `<ul>
            <li>SQLite: bật <code>PRAGMA journal_mode=WAL</code>, gom nhiều ghi vào một transaction.</li>
            <li>Có migration schema theo version, chạy tự động khi OTA lên bản mới.</li>
            <li>Dữ liệu dạng document (cấu hình thiết bị) có thể lưu JSON hoặc dùng key-value store.</li>
            <li>Giới hạn kích thước bảng lịch sử để bảo vệ eMMC.</li>
          </ul>`,
          related: ['emmc'],
        },
        {
          id: 'automation',
          label: 'Automation engine',
          summary: 'Rule, scene, schedule, group trên smart home hub.',
          details: `<ul>
            <li>Rule = Trigger (sự kiện/thời gian) + Condition + Action.</li>
            <li>Chạy cục bộ trên hub để vẫn hoạt động khi mất internet.</li>
            <li>Phát hiện vòng lặp rule (A bật B, B tắt A...) và giới hạn tần suất kích hoạt.</li>
            <li>Lịch (schedule) phải xử lý đúng timezone và khi thiết bị chưa đồng bộ được NTP.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'media',
      label: 'Multimedia & AI',
      summary: 'Streaming camera và AI detection trên thiết bị edge.',
      details: `<p>Kinh nghiệm từ AI Camera Hub: nhận luồng từ camera IP, chạy nhận diện người/thú cưng và kích hoạt automation smart home.</p>`,
      children: [
        {
          id: 'rtsp',
          label: 'RTSP',
          summary: 'Nhận luồng từ camera IP.',
          details: `<ul>
            <li>RTSP điều khiển phiên (DESCRIBE, SETUP, PLAY), dữ liệu đi qua RTP.</li>
            <li>Dùng RTP over TCP khi mạng hay mất gói; UDP cho độ trễ thấp hơn.</li>
            <li>Camera thường có main stream (độ phân giải cao) và sub stream — dùng sub stream cho AI để tiết kiệm tài nguyên.</li>
            <li>Luôn có cơ chế reconnect khi camera reboot hoặc đổi IP.</li>
          </ul>`,
        },
        {
          id: 'gstreamer',
          label: 'GStreamer & FFmpeg',
          summary: 'Pipeline decode, xử lý và ghi hình.',
          details: `<ul>
            <li>Ưu tiên decoder phần cứng của SoC để giảm CPU.</li>
            <li><code>appsink</code> để lấy frame vào code C++ xử lý AI.</li>
            <li>Dùng <code>queue</code> với <code>leaky=downstream</code> để bỏ frame cũ thay vì tích độ trễ.</li>
            <li>FFmpeg hợp cho các tác vụ đơn lẻ: cắt clip, chuyển định dạng, tạo thumbnail.</li>
          </ul>
          <pre><code>gst-launch-1.0 rtspsrc location=rtsp://cam/sub latency=200 ! \\
  rtph264depay ! h264parse ! avdec_h264 ! videoconvert ! \\
  queue leaky=downstream max-size-buffers=2 ! autovideosink</code></pre>`,
        },
        {
          id: 'opencv',
          label: 'OpenCV & AI',
          summary: 'Tiền xử lý ảnh và giảm báo động giả.',
          details: `<ul>
            <li>Tiền xử lý: resize, chuyển màu, chuẩn hóa đúng như lúc train model.</li>
            <li>Giảm báo động giả: vùng quan tâm (ROI), ngưỡng confidence, yêu cầu phát hiện liên tiếp N frame.</li>
            <li>Kết hợp motion detection rẻ tiền để chỉ chạy model khi cần.</li>
            <li>Kết quả nhận diện được đẩy vào automation engine: bật đèn, hú còi, gửi thông báo.</li>
          </ul>`,
          related: ['automation'],
        },
      ],
    },
    {
      id: 'debug',
      label: 'Debugging & Tools',
      summary: 'Tìm lỗi từ userspace xuống kernel.',
      details: `<p>Debug hệ thống nhúng là kỹ năng quan trọng nhất mình học được: lỗi thường chỉ xảy ra ngoài thực tế, sau nhiều ngày chạy.</p>`,
      children: [
        {
          id: 'gdb',
          label: 'GDB & core dump',
          summary: 'Debug crash trên target.',
          details: `<ul>
            <li>Bật core dump trên thiết bị (<code>ulimit -c unlimited</code>, <code>core_pattern</code>), đẩy về server khi có mạng.</li>
            <li>Giữ file binary có symbol tương ứng mỗi bản phát hành để phân tích sau.</li>
            <li><code>gdbserver</code> trên target + <code>gdb-multiarch</code> trên PC để debug từ xa.</li>
          </ul>
          <pre><code>gdb-multiarch ./app core
(gdb) bt full
(gdb) info threads
(gdb) thread apply all bt</code></pre>`,
        },
        {
          id: 'kernel-panic',
          label: 'Kernel panic',
          summary: 'Thu thập và phân tích khi kernel chết.',
          details: `<ul>
            <li>Lưu log trước khi chết: <code>pstore/ramoops</code> giữ log qua lần reboot.</li>
            <li>Đọc call trace, dùng <code>addr2line</code>/<code>decode_stacktrace.sh</code> với <code>vmlinux</code> tương ứng.</li>
            <li>Nghi ngờ phổ biến: driver bên thứ ba, thiếu bộ nhớ, nguồn điện không ổn định, phần cứng lưu trữ lỗi.</li>
            <li>Watchdog phần cứng để thiết bị tự hồi phục thay vì treo vĩnh viễn.</li>
          </ul>`,
          related: ['emmc', 'boot-kernel'],
        },
        {
          id: 'perf',
          label: 'Performance & memory',
          summary: 'Tìm nút thắt CPU, rò rỉ bộ nhớ.',
          details: `<ul>
            <li><code>top</code>/<code>htop</code>, <code>perf</code>, <code>strace</code> để biết process đang làm gì.</li>
            <li>Rò rỉ bộ nhớ: theo dõi RSS dài ngày, Valgrind/ASan trên host.</li>
            <li>Đo trước khi tối ưu; ghi lại số liệu trước/sau để chứng minh hiệu quả.</li>
          </ul>`,
        },
        {
          id: 'tooling',
          label: 'Shell, Git, Docker',
          summary: 'Công cụ làm việc hằng ngày.',
          details: `<ul>
            <li>Shell script cho tự động hóa build, flash và thu thập log; luôn bắt đầu bằng <code>set -euo pipefail</code>.</li>
            <li>Git + GitLab CI: build và test tự động cho mỗi merge request.</li>
            <li>Docker để môi trường build giống nhau giữa các máy và CI.</li>
            <li>SSH key, <code>scp</code>/<code>rsync</code> để đẩy nhanh bản build lên board.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'soft',
      label: 'Process & People',
      summary: 'Làm việc nhóm, quản lý dự án, môi trường quốc tế.',
      details: `<p>Phần mềm tốt được làm bởi những đội phối hợp tốt.</p>`,
      children: [
        {
          id: 'pm',
          label: 'Project management',
          summary: 'Dẫn dắt dự án Home Controller Premium với team 11 người.',
          details: `<ul>
            <li>Chia nhỏ mục tiêu theo milestone phần cứng (sample → pilot → mass production).</li>
            <li>Rủi ro lớn nhất thường nằm ở phần tích hợp (module 4G, SoC mới) — làm proof-of-concept sớm.</li>
            <li>Vừa làm PM vừa làm lead dev: dành thời gian cố định cho review code và gỡ khó cho team.</li>
          </ul>`,
        },
        {
          id: 'agile',
          label: 'Scrum & Agile',
          summary: 'Sprint, backlog, và Waterfall cho phần cứng.',
          details: `<ul>
            <li>Phần mềm đi theo sprint; phần cứng và chứng nhận đi theo mốc cố định — cần kết hợp cả hai.</li>
            <li>Definition of Done có cả self-test trên thiết bị thật, không chỉ "code xong".</li>
            <li>Jira để theo dõi issue từ QA/QC đến khi đóng.</li>
          </ul>`,
        },
        {
          id: 'global',
          label: 'Global collaboration',
          summary: 'Làm việc với team Hàn Quốc, on-site Seoul & Changwon.',
          details: `<ul>
            <li>Ghi chép rõ ràng bằng văn bản: yêu cầu, quyết định, biên bản họp — giảm hiểu lầm do khác ngôn ngữ.</li>
            <li>Gặp trực tiếp khi on-site giúp tích hợp nhanh hơn rất nhiều so với trao đổi qua email.</li>
            <li>Tiếng Anh (TOEIC 850) là ngôn ngữ chung khi làm việc với đội ngũ quốc tế.</li>
          </ul>`,
        },
      ],
    },
  ],
};
