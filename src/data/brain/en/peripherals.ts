import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  peripherals: {
    label: 'Peripherals & interfaces',
    summary: 'GPIO, serial buses, USB, SDIO, Ethernet.',
    details: `<p>Most of a firmware's time is spent talking to other chips. Each bus has its own "personality" — understanding it at the electrical signal level makes debugging many times faster.</p>`,
  },
  gpio: {
    label: 'GPIO',
    summary: 'Push-pull, open-drain, pull-ups, debouncing.',
    details: `<ul>
        <li><strong>Push-pull</strong> actively drives high/low; <strong>open-drain</strong> only pulls low and needs a pull-up — used for shared buses (I2C) and level shifting.</li>
        <li>A floating input = random readings + wasted power. Always have a pull-up/down.</li>
        <li>Buttons need debouncing (an RC circuit in hardware or 10–50 ms in software).</li>
        <li>On Linux: <code>libgpiod</code> (<code>gpioget</code>, <code>gpiomon</code>) instead of the deprecated sysfs interface.</li>
      </ul>`,
  },
  'serial-buses': {
    label: 'Serial buses',
    summary: 'UART, I2C, SPI, CAN.',
  },
  uart: {
    label: 'UART',
    summary: 'No clock — both sides must agree on the baud rate.',
    details: `<ul>
            <li>Frame: start bit, 5–9 data bits, parity, stop bits. "8N1" is the most common.</li>
            <li>The combined baud rate error of both sides should be &lt; ~2–3%.</li>
            <li>High speeds need flow control (RTS/CTS) or DMA + the idle-line interrupt to avoid losing bytes.</li>
            <li>Common mistakes: wiring TX to TX, mismatched voltage levels 1.8 V/3.3 V/RS-232.</li>
          </ul>`,
  },
  i2c: {
    label: 'I2C',
    summary: 'Two wires, many devices, open-drain.',
    details: `<ul>
            <li>SDA/SCL are open-drain + pull-ups; the pull-up value depends on bus capacitance and speed (100k/400k/1 MHz).</li>
            <li>7-bit addresses; NACK = the device is not answering (wrong address, not powered, busy).</li>
            <li><strong>A stuck bus</strong> (a slave holding SDA low after a mid-transaction reset): send 9 SCL pulses to release it.</li>
            <li>Clock stretching: the slave holds SCL to "ask for more time" — not every master supports it.</li>
            <li>Linux: <code>i2cdetect -y 1</code>, <code>i2cget</code>, <code>i2ctransfer</code>.</li>
          </ul>`,
  },
  spi: {
    label: 'SPI',
    summary: 'Fast, full-duplex, 4 modes.',
    details: `<ul>
            <li>SCLK, MOSI, MISO, CS. Speeds of tens of MHz.</li>
            <li>Wrong <strong>CPOL/CPHA</strong> (modes 0–3) is the number one mistake — data shifted by 1 bit or complete garbage.</li>
            <li>CS may need to stay low for the whole multi-byte transaction.</li>
            <li>Long wires + high speed → ringing; lower the speed, add series resistors.</li>
          </ul>`,
  },
  can: {
    label: 'CAN',
    summary: 'A noise-robust differential bus for industry/automotive.',
    details: `<ul>
            <li>Differential CANH/CANL, 120 Ω terminators at both ends of the bus.</li>
            <li>Arbitration by ID: the lower ID wins, no data is lost on collisions.</li>
            <li>Error counters, bus-off — a faulty node removes itself from the bus.</li>
            <li>Linux: SocketCAN (<code>candump</code>, <code>cansend</code>).</li>
          </ul>`,
  },
  usb: {
    label: 'USB',
    summary: 'Descriptors, enumeration, classes, gadgets.',
  },
  'usb-enum': {
    label: 'Enumeration & descriptors',
    summary: 'The host asks, the device says who it is.',
    details: `<ul>
            <li>Descriptor tree: Device → Configuration → Interface → Endpoint (+ String).</li>
            <li>The host always takes the initiative; the device only answers. Every transaction is started by the host.</li>
            <li>Endpoint 0 (control) is used for enumeration; other endpoints carry data.</li>
            <li>Enumeration failures often come from descriptors with wrong lengths, a VID/PID that clashes with another driver, or insufficient power.</li>
          </ul>`,
  },
  'usb-transfer': {
    label: 'Transfer types',
    summary: 'Control, bulk, interrupt, isochronous.',
    details: `<ul>
            <li><strong>Bulk</strong>: large, guaranteed correct, no timing guarantee (mass storage, CDC data).</li>
            <li><strong>Interrupt</strong>: small, with a polling interval (HID, mice, keyboards).</li>
            <li><strong>Isochronous</strong>: guaranteed bandwidth, no retries (audio, video).</li>
            <li>A packet shorter than the max packet size (or a ZLP) ends a transfer — forgetting the ZLP is a classic bug.</li>
          </ul>`,
  },
  'usb-class': {
    label: 'Device classes',
    summary: 'CDC-ACM, ECM/RNDIS, HID, MSC, DFU.',
    details: `<ul>
            <li>Use a standard class → no host-side driver to write.</li>
            <li>CDC-ACM: a virtual serial port — an extremely handy debug/console channel.</li>
            <li>CDC-ECM/NCM (Linux/macOS), RNDIS (older Windows): networking over USB.</li>
            <li>MSC: the device appears as a disk. DFU: firmware updates over USB.</li>
            <li>Composite devices: several classes on one port (serial + network).</li>
          </ul>`,
  },
  'usb-gadget': {
    label: 'Linux gadget (configfs)',
    summary: 'Turning a Linux board into a USB device.',
    details: `<pre><code>cd /sys/kernel/config/usb_gadget
mkdir g1 && cd g1
echo 0x1d6b > idVendor; echo 0x0104 > idProduct
mkdir -p strings/0x409 configs/c.1 functions/acm.usb0
echo "My Device" > strings/0x409/product
ln -s functions/acm.usb0 configs/c.1/
ls /sys/class/udc > UDC</code></pre>
          <p>The device appears as <code>/dev/ttyACM0</code> on the PC and <code>/dev/ttyGS0</code> on the board.</p>`,
  },
  'sdio-emmc-bus': {
    label: 'SDIO / eMMC bus',
    summary: 'The bus for memory cards, eMMC and WiFi modules.',
    details: `<ul>
        <li>CMD + CLK + 1/4/8 data lines; the HS200/HS400 speed modes need signal tuning.</li>
        <li>Many WiFi modules use SDIO — "WiFi keeps disconnecting" is sometimes an SDIO signal problem.</li>
        <li>Lowering the speed mode in the device tree is a quick way to check for signal integrity problems.</li>
      </ul>`,
  },
  ethernet: {
    label: 'Ethernet PHY',
    summary: 'MAC, PHY, MDIO, RGMII.',
    details: `<ul>
        <li>The MAC is in the SoC, the PHY is a separate chip; they talk over RGMII/RMII (data) and MDIO (configuration).</li>
        <li>Wrong RGMII delays (rx/tx internal delay) → the link comes up but packets are lost. Set <code>phy-mode = "rgmii-id"</code> in the device tree.</li>
        <li><code>ethtool eth0</code>, <code>ethtool -S</code> to see the speed and CRC errors.</li>
      </ul>`,
  },
};

export default en;
