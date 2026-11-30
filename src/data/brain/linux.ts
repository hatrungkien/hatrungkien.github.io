import type { BrainNode } from './types';

export const linux: BrainNode = {
  id: 'linux',
  label: 'Embedded Linux',
  summary: 'Boot, kernel, driver, build system, userspace.',
  details: `<p>Nền tảng của các sản phẩm mình làm: hub smart home trên ARM, camera hub trên NanoPi R6S/Jetson Nano. Nguyên tắc: <strong>build tái lập được, boot chịu được mất điện, log còn khi thiết bị chết</strong>.</p>`,
  children: [
    {
      id: 'boot-chain',
      label: 'Boot chain',
      summary: 'ROM → SPL → U-Boot → kernel → init.',
      children: [
        {
          id: 'uboot',
          label: 'U-Boot',
          summary: 'Bootloader phổ biến nhất.',
          details: `<ul>
            <li>Biến môi trường (<code>bootcmd</code>, <code>bootargs</code>) quyết định boot từ đâu, tham số kernel nào.</li>
            <li><code>bootcount</code> + <code>altbootcmd</code> là nền tảng cho rollback A/B.</li>
            <li>Bản production: tắt hoặc đặt mật khẩu cho console U-Boot, <code>bootdelay=0</code>.</li>
            <li>FIT image gom kernel + DTB + initramfs và có thể ký.</li>
          </ul>`,
          related: ['ota', 'secure-boot'],
        },
        {
          id: 'kernel-cmdline',
          label: 'Kernel & cmdline',
          summary: 'Cấu hình kernel và tham số khởi động.',
          details: `<ul>
            <li>Giữ <code>defconfig</code> trong git; dùng <code>make savedefconfig</code> sau khi sửa.</li>
            <li><code>console=ttyS2,1500000 root=/dev/mmcblk0p2 rootwait ro</code></li>
            <li><code>panic=5</code> để tự reboot sau panic; <code>loglevel</code> giảm log khi production.</li>
          </ul>`,
        },
        {
          id: 'init',
          label: 'Init & systemd',
          summary: 'Khởi động và giám sát service.',
          details: `<ul>
            <li>systemd: dependency, restart policy, cgroup giới hạn tài nguyên, watchdog cho từng service (<code>WatchdogSec=</code>).</li>
            <li>Thiết bị nhỏ: BusyBox init / runit đủ dùng và boot nhanh hơn.</li>
            <li><code>systemd-analyze blame</code> để tối ưu thời gian boot.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'device-tree',
      label: 'Device tree',
      summary: 'Mô tả phần cứng tách khỏi code driver.',
      posts: ['device-tree-va-platform-driver'],
      details: `<ul>
        <li>Node có <code>compatible</code> → kernel tìm driver khớp.</li>
        <li>Đổi chân GPIO, bật UART, khai báo chip I2C — thường chỉ sửa DTS.</li>
        <li>Overlay (<code>.dtbo</code>) cho các biến thể phần cứng hoặc board mở rộng.</li>
        <li>Debug: <code>/proc/device-tree</code>, <code>dtc -I fs /proc/device-tree</code>.</li>
      </ul>`,
    },
    {
      id: 'drivers',
      label: 'Kernel driver',
      summary: 'Platform driver, char device, sysfs.',
      posts: ['device-tree-va-platform-driver'],
      details: `<ul>
        <li>Platform driver: <code>probe()</code> lấy tài nguyên từ DT qua <code>devm_*</code> (tự giải phóng).</li>
        <li>Giao tiếp userspace: char device (<code>read/write/ioctl</code>), sysfs attribute, hoặc subsystem chuẩn (IIO, input, LED, hwmon).</li>
        <li>Ưu tiên dùng subsystem có sẵn trước khi viết char device riêng.</li>
        <li>Không bao giờ sleep trong vùng giữ spinlock hoặc trong hard IRQ.</li>
      </ul>`,
    },
    {
      id: 'build-systems',
      label: 'Build system',
      summary: 'Yocto, Buildroot, OpenWRT.',
      children: [
        {
          id: 'yocto',
          label: 'Yocto Project',
          summary: 'Layer, recipe, bbappend.',
          details: `<ul>
            <li>Tạo layer riêng (<code>meta-mycompany</code>), không sửa layer upstream — dùng <code>.bbappend</code>.</li>
            <li>sstate-cache và download dir dùng chung giúp build lại nhanh hơn rất nhiều.</li>
            <li><code>bitbake -e</code> để xem giá trị cuối cùng của biến; <code>devtool</code> để sửa source nhanh.</li>
            <li>Tạo SDK: <code>bitbake &lt;image&gt; -c populate_sdk</code>.</li>
          </ul>`,
        },
        {
          id: 'buildroot',
          label: 'Buildroot',
          summary: 'Đơn giản, nhanh, image nhỏ.',
          details: `<ul>
            <li>Một file <code>defconfig</code> mô tả cả hệ thống — dễ hiểu cho team nhỏ.</li>
            <li><code>BR2_EXTERNAL</code> để giữ package và board riêng ngoài cây Buildroot.</li>
            <li>Thay đổi toolchain/config lớn thường phải build lại từ đầu.</li>
          </ul>`,
        },
        {
          id: 'openwrt',
          label: 'OpenWRT',
          summary: 'Khi thiết bị là router/gateway.',
          details: `<ul>
            <li>Network stack, firewall, UCI config, opkg package có sẵn.</li>
            <li>procd quản lý service; ubus làm IPC giữa các daemon.</li>
            <li>Hợp với gateway IoT cần nhiều tính năng mạng.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'porting',
      label: 'Board porting',
      summary: 'Đưa Linux lên board mới.',
      details: `<ol>
        <li>Console UART chạy được trước tiên.</li>
        <li>Bootloader + DDR ổn định (memtest).</li>
        <li>Boot từ eMMC/SD, phân vùng rõ ràng (boot, rootfs A/B, data).</li>
        <li>Mạng, RTC, watchdog, USB.</li>
        <li>Ngoại vi riêng: module 4G, radio Zigbee/Z-Wave, camera, GPU/NPU.</li>
        <li>Stress test: nhiệt, mất điện, chạy dài ngày.</li>
      </ol>
      <p>Khi mainboard cũ end-of-life, khó nhất là giữ nguyên hành vi với hàng nghìn thiết bị đang chạy ngoài thực tế.</p>`,
    },
    {
      id: 'userspace',
      label: 'Userspace hệ thống',
      summary: 'Process, signal, IPC, resource limit.',
      details: `<ul>
        <li>Xử lý <code>SIGTERM</code> để dừng sạch; <code>SIGPIPE</code> khi ghi vào socket đã đóng.</li>
        <li>IPC: Unix socket, D-Bus, shared memory + eventfd cho dữ liệu lớn.</li>
        <li>Giới hạn bằng cgroup: <code>MemoryMax</code>, <code>CPUQuota</code>.</li>
        <li>OOM killer: đặt <code>oom_score_adj</code> để service quan trọng bị giết sau cùng.</li>
      </ul>`,
      related: ['microservice'],
    },
  ],
};
