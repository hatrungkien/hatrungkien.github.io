import type { BrainNode } from './types';

export const peripherals: BrainNode = {
  id: 'peripherals',
  label: 'Ngoại vi & giao tiếp',
  summary: 'GPIO, bus nối tiếp, USB, SDIO, Ethernet.',
  details: `<p>Phần lớn thời gian của firmware là nói chuyện với chip khác. Mỗi bus có "tính cách" riêng — hiểu nó ở mức tín hiệu điện giúp debug nhanh gấp nhiều lần.</p>`,
  children: [
    {
      id: 'gpio',
      label: 'GPIO',
      summary: 'Push-pull, open-drain, pull-up, debounce.',
      details: `<ul>
        <li><strong>Push-pull</strong> chủ động kéo cao/thấp; <strong>open-drain</strong> chỉ kéo thấp, cần pull-up — dùng cho bus chung (I2C) và chuyển mức điện áp.</li>
        <li>Chân input thả nổi = đọc ngẫu nhiên + tốn điện. Luôn có pull-up/down.</li>
        <li>Nút bấm cần debounce (phần cứng RC hoặc phần mềm 10–50 ms).</li>
        <li>Trên Linux: <code>libgpiod</code> (<code>gpioget</code>, <code>gpiomon</code>) thay cho sysfs đã deprecated.</li>
      </ul>`,
    },
    {
      id: 'serial-buses',
      label: 'Bus nối tiếp',
      summary: 'UART, I2C, SPI, CAN.',
      posts: ['logic-analyzer-debug-uart-i2c-spi'],
      children: [
        {
          id: 'uart',
          label: 'UART',
          summary: 'Không có clock — hai bên phải thống nhất baudrate.',
          details: `<ul>
            <li>Khung: start bit, 5–9 data bit, parity, stop bit. "8N1" là phổ biến nhất.</li>
            <li>Sai lệch baudrate tổng hai bên nên &lt; ~2–3%.</li>
            <li>Tốc độ cao cần flow control (RTS/CTS) hoặc DMA + ngắt idle-line để không mất byte.</li>
            <li>Lỗi hay gặp: nối TX–TX, lệch mức điện áp 1.8V/3.3V/RS-232.</li>
          </ul>`,
        },
        {
          id: 'i2c',
          label: 'I2C',
          summary: 'Hai dây, nhiều thiết bị, open-drain.',
          details: `<ul>
            <li>SDA/SCL open-drain + pull-up; giá trị pull-up phụ thuộc điện dung bus và tốc độ (100k/400k/1MHz).</li>
            <li>Địa chỉ 7-bit; NACK = thiết bị không trả lời (sai địa chỉ, chưa cấp nguồn, đang bận).</li>
            <li><strong>Bus bị treo</strong> (slave giữ SDA thấp sau reset giữa chừng): phát 9 xung SCL để giải phóng.</li>
            <li>Clock stretching: slave kéo SCL để "xin thêm thời gian" — không phải master nào cũng hỗ trợ.</li>
            <li>Linux: <code>i2cdetect -y 1</code>, <code>i2cget</code>, <code>i2ctransfer</code>.</li>
          </ul>`,
        },
        {
          id: 'spi',
          label: 'SPI',
          summary: 'Nhanh, full-duplex, 4 mode.',
          details: `<ul>
            <li>SCLK, MOSI, MISO, CS. Tốc độ hàng chục MHz.</li>
            <li><strong>CPOL/CPHA</strong> (mode 0–3) sai là lỗi số một — dữ liệu lệch 1 bit hoặc rác hoàn toàn.</li>
            <li>CS có thể cần giữ thấp xuyên suốt cả giao dịch nhiều byte.</li>
            <li>Dây dài + tốc độ cao → ringing; giảm tốc độ, thêm điện trở series.</li>
          </ul>`,
        },
        {
          id: 'can',
          label: 'CAN',
          summary: 'Bus vi sai bền nhiễu cho công nghiệp/ô tô.',
          details: `<ul>
            <li>Vi sai CANH/CANL, terminator 120Ω ở hai đầu bus.</li>
            <li>Arbitration theo ID: ID nhỏ hơn thắng, không mất dữ liệu khi va chạm.</li>
            <li>Error counter, bus-off — node lỗi tự tách khỏi bus.</li>
            <li>Linux: SocketCAN (<code>candump</code>, <code>cansend</code>).</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'usb',
      label: 'USB',
      summary: 'Descriptor, enumeration, class, gadget.',
      posts: ['usb-gadget-tren-embedded-linux'],
      children: [
        {
          id: 'usb-enum',
          label: 'Enumeration & descriptor',
          summary: 'Host hỏi, device trả lời mình là ai.',
          details: `<ul>
            <li>Cây descriptor: Device → Configuration → Interface → Endpoint (+ String).</li>
            <li>Host luôn là bên chủ động; device chỉ trả lời. Mọi giao dịch đều do host khởi tạo.</li>
            <li>Endpoint 0 (control) dùng cho enumeration; các endpoint khác cho dữ liệu.</li>
            <li>Lỗi enumeration hay do descriptor sai độ dài, VID/PID trùng driver khác, nguồn không đủ.</li>
          </ul>`,
        },
        {
          id: 'usb-transfer',
          label: 'Kiểu truyền',
          summary: 'Control, bulk, interrupt, isochronous.',
          details: `<ul>
            <li><strong>Bulk</strong>: lớn, đảm bảo đúng, không đảm bảo thời gian (mass storage, CDC data).</li>
            <li><strong>Interrupt</strong>: nhỏ, có polling interval (HID, chuột, bàn phím).</li>
            <li><strong>Isochronous</strong>: đảm bảo băng thông, không retry (audio, video).</li>
            <li>Gói ngắn hơn max packet size (hoặc ZLP) báo kết thúc transfer — quên ZLP là bug kinh điển.</li>
          </ul>`,
        },
        {
          id: 'usb-class',
          label: 'Device class',
          summary: 'CDC-ACM, ECM/RNDIS, HID, MSC, DFU.',
          details: `<ul>
            <li>Dùng class chuẩn → không cần viết driver phía host.</li>
            <li>CDC-ACM: cổng serial ảo — kênh debug/console cực tiện.</li>
            <li>CDC-ECM/NCM (Linux/macOS), RNDIS (Windows cũ): mạng qua USB.</li>
            <li>MSC: thiết bị hiện như ổ đĩa. DFU: nạp firmware qua USB.</li>
            <li>Composite device: nhiều class trên một cổng (serial + network).</li>
          </ul>`,
        },
        {
          id: 'usb-gadget',
          label: 'Linux gadget (configfs)',
          summary: 'Biến board Linux thành USB device.',
          details: `<pre><code>cd /sys/kernel/config/usb_gadget
mkdir g1 && cd g1
echo 0x1d6b > idVendor; echo 0x0104 > idProduct
mkdir -p strings/0x409 configs/c.1 functions/acm.usb0
echo "My Device" > strings/0x409/product
ln -s functions/acm.usb0 configs/c.1/
ls /sys/class/udc > UDC</code></pre>
          <p>Thiết bị xuất hiện như <code>/dev/ttyACM0</code> trên PC và <code>/dev/ttyGS0</code> trên board.</p>`,
          posts: ['usb-gadget-tren-embedded-linux'],
        },
      ],
    },
    {
      id: 'sdio-emmc-bus',
      label: 'SDIO / eMMC bus',
      summary: 'Bus cho thẻ nhớ, eMMC và module WiFi.',
      details: `<ul>
        <li>CMD + CLK + 1/4/8 data line; các mode tốc độ HS200/HS400 cần tuning tín hiệu.</li>
        <li>Nhiều module WiFi dùng SDIO — lỗi "WiFi mất kết nối" đôi khi là lỗi tín hiệu SDIO.</li>
        <li>Giảm mode tốc độ trong device tree là cách nhanh để kiểm tra lỗi signal integrity.</li>
      </ul>`,
      related: ['emmc-internals'],
    },
    {
      id: 'ethernet',
      label: 'Ethernet PHY',
      summary: 'MAC, PHY, MDIO, RGMII.',
      details: `<ul>
        <li>MAC trong SoC, PHY là chip riêng; nói chuyện qua RGMII/RMII (dữ liệu) và MDIO (cấu hình).</li>
        <li>RGMII delay (rx/tx internal delay) sai → link lên nhưng mất gói. Cấu hình <code>phy-mode = "rgmii-id"</code> trong device tree.</li>
        <li><code>ethtool eth0</code>, <code>ethtool -S</code> để xem tốc độ, lỗi CRC.</li>
      </ul>`,
    },
  ],
};
