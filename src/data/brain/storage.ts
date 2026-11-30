import type { BrainNode } from './types';

export const storage: BrainNode = {
  id: 'storage',
  label: 'Lưu trữ',
  summary: 'eMMC, NAND/NOR, filesystem, an toàn khi mất điện.',
  details: `<p>Thiết bị chạy 24/7 trong nhiều năm: lưu trữ là thứ <strong>chắc chắn sẽ hỏng</strong> nếu phần mềm không tôn trọng nó.</p>`,
  posts: ['emmc-tu-ben-trong', 'ghi-du-lieu-an-toan-khi-mat-dien'],
  children: [
    {
      id: 'emmc-internals',
      label: 'eMMC',
      summary: 'NAND + controller trong một gói.',
      posts: ['emmc-tu-ben-trong', 'debug-kernel-panic-va-loi-emmc'],
      children: [
        {
          id: 'emmc-arch',
          label: 'Bên trong eMMC',
          summary: 'FTL, wear leveling, write amplification.',
          details: `<ul>
            <li>Controller chạy FTL (Flash Translation Layer): ánh xạ địa chỉ logic → trang NAND vật lý.</li>
            <li>NAND ghi theo trang, xoá theo block lớn → ghi nhỏ ngẫu nhiên gây <strong>write amplification</strong>.</li>
            <li>Wear leveling phân tán ghi, nhưng không cứu được nếu tổng lượng ghi vượt TBW.</li>
            <li>Mỗi lần mất điện giữa lúc controller đang ghi metadata là một rủi ro.</li>
          </ul>`,
        },
        {
          id: 'emmc-partitions',
          label: 'Phân vùng phần cứng',
          summary: 'boot0/boot1, RPMB, user, GP.',
          details: `<ul>
            <li><strong>boot0/boot1</strong>: vùng riêng cho bootloader, có thể khoá ghi.</li>
            <li><strong>RPMB</strong>: vùng chống replay, xác thực bằng HMAC key — lưu counter, khoá bí mật.</li>
            <li><strong>User area</strong>: nơi chứa bảng phân vùng GPT/MBR thông thường.</li>
            <li>Có thể chuyển một phần sang <em>enhanced/pSLC</em> để bền hơn (đổi dung lượng lấy độ bền).</li>
          </ul>
          <pre><code>mmc bootpart enable 1 1 /dev/mmcblk0
echo 0 > /sys/block/mmcblk0boot0/force_ro</code></pre>`,
          related: ['key-storage'],
        },
        {
          id: 'emmc-health',
          label: 'Sức khoẻ & giám sát',
          summary: 'EXT_CSD life time, pre-EOL.',
          details: `<pre><code>mmc extcsd read /dev/mmcblk0 | grep -iE 'life|eol'</code></pre>
          <ul>
            <li><code>DEVICE_LIFE_TIME_EST_TYP_A/B</code>: 0x01 = 0–10% đã dùng ... 0x0B = vượt tuổi thọ.</li>
            <li><code>PRE_EOL_INFO</code>: 0x01 bình thường, 0x02 cảnh báo, 0x03 nguy cấp.</li>
            <li>Gửi chỉ số này về server định kỳ → phát hiện sớm phần mềm ghi quá nhiều.</li>
          </ul>`,
        },
        {
          id: 'emmc-write-reduce',
          label: 'Giảm ghi',
          summary: 'Thói quen bảo vệ flash.',
          details: `<ul>
            <li>Log vào tmpfs/ring buffer, chỉ flush khi cần hoặc khi có lỗi.</li>
            <li>Mount <code>noatime</code>; rootfs read-only (squashfs) + overlay chỉ cho dữ liệu cần thiết.</li>
            <li>SQLite: WAL, gom transaction, tránh ghi mỗi lần trạng thái thay đổi.</li>
            <li>Không swap trên eMMC.</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'raw-flash',
      label: 'NAND / NOR thô',
      summary: 'Flash không có controller — phần mềm tự lo.',
      details: `<ul>
        <li>NOR: đọc ngẫu nhiên nhanh, execute-in-place, dung lượng nhỏ — chứa bootloader.</li>
        <li>Raw NAND: cần ECC, quản lý bad block, wear leveling ở phần mềm.</li>
        <li>Trên Linux: MTD → UBI → UBIFS. Không đặt ext4 trực tiếp lên raw NAND.</li>
        <li>MCU: dùng LittleFS hoặc NVS — được thiết kế để chịu mất điện.</li>
      </ul>`,
    },
    {
      id: 'filesystems',
      label: 'Filesystem',
      summary: 'ext4, squashfs, f2fs, UBIFS, LittleFS.',
      details: `<table><tr><th>FS</th><th>Dùng khi</th></tr>
        <tr><td>squashfs</td><td>rootfs read-only, nén, không mòn</td></tr>
        <tr><td>ext4</td><td>dữ liệu trên eMMC/SD, có journal</td></tr>
        <tr><td>f2fs</td><td>tối ưu cho flash có FTL</td></tr>
        <tr><td>UBIFS</td><td>raw NAND</td></tr>
        <tr><td>LittleFS</td><td>MCU, chịu mất điện</td></tr></table>`,
    },
    {
      id: 'power-loss',
      label: 'An toàn khi mất điện',
      summary: 'Ghi tạm → fsync → rename.',
      posts: ['ghi-du-lieu-an-toan-khi-mat-dien'],
      details: `<pre><code>write(tmp_fd, data, len);
fsync(tmp_fd);              // dữ liệu xuống đĩa
close(tmp_fd);
rename("cfg.tmp", "cfg");   // atomic
fsync(dir_fd);              // metadata thư mục xuống đĩa</code></pre>
      <ul>
        <li>Luôn có bản dự phòng + checksum/CRC để phát hiện file hỏng.</li>
        <li>Test bằng cách cắt điện tự động hàng nghìn lần (relay + script).</li>
      </ul>`,
    },
  ],
};
