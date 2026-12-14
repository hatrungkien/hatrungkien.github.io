import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  storage: {
    label: 'Storage',
    summary: 'eMMC, NAND/NOR, filesystems, power-loss safety.',
    details: `<p>For devices running 24/7 for years, storage is the thing that <strong>will certainly fail</strong> if the software doesn't respect it.</p>`,
  },
  'emmc-internals': {
    label: 'eMMC',
    summary: 'NAND + a controller in one package.',
  },
  'emmc-arch': {
    label: 'Inside an eMMC',
    summary: 'FTL, wear leveling, write amplification.',
    details: `<ul>
            <li>The controller runs an FTL (Flash Translation Layer): mapping logical addresses → physical NAND pages.</li>
            <li>NAND writes by page and erases by large block → small random writes cause <strong>write amplification</strong>.</li>
            <li>Wear leveling spreads writes, but cannot help if total writes exceed the TBW.</li>
            <li>Every power loss while the controller is writing metadata is a risk.</li>
          </ul>`,
  },
  'emmc-partitions': {
    label: 'Hardware partitions',
    summary: 'boot0/boot1, RPMB, user, GP.',
    details: `<ul>
            <li><strong>boot0/boot1</strong>: separate areas for the bootloader, can be write-locked.</li>
            <li><strong>RPMB</strong>: a replay-protected area authenticated with an HMAC key — for counters and secret keys.</li>
            <li><strong>User area</strong>: where the regular GPT/MBR partition table lives.</li>
            <li>Part of it can be switched to <em>enhanced/pSLC</em> for more endurance (trading capacity for durability).</li>
          </ul>
          <pre><code>mmc bootpart enable 1 1 /dev/mmcblk0
echo 0 > /sys/block/mmcblk0boot0/force_ro</code></pre>`,
  },
  'emmc-health': {
    label: 'Health & monitoring',
    summary: 'EXT_CSD life time, pre-EOL.',
    details: `<pre><code>mmc extcsd read /dev/mmcblk0 | grep -iE 'life|eol'</code></pre>
          <ul>
            <li><code>DEVICE_LIFE_TIME_EST_TYP_A/B</code>: 0x01 = 0–10% used ... 0x0B = beyond its rated life.</li>
            <li><code>PRE_EOL_INFO</code>: 0x01 normal, 0x02 warning, 0x03 urgent.</li>
            <li>Send these values to the server regularly → catch software that writes too much early.</li>
          </ul>`,
  },
  'emmc-write-reduce': {
    label: 'Reducing writes',
    summary: 'Habits that protect flash.',
    details: `<ul>
            <li>Log to tmpfs/a ring buffer, and only flush when needed or on errors.</li>
            <li>Mount with <code>noatime</code>; a read-only rootfs (squashfs) + an overlay only for the data that needs it.</li>
            <li>SQLite: WAL, batched transactions, avoid writing every time a state changes.</li>
            <li>No swap on eMMC.</li>
          </ul>`,
  },
  'raw-flash': {
    label: 'Raw NAND / NOR',
    summary: 'Flash without a controller — software does everything.',
    details: `<ul>
        <li>NOR: fast random reads, execute-in-place, small capacity — holds the bootloader.</li>
        <li>Raw NAND: needs ECC, bad block management and wear leveling in software.</li>
        <li>On Linux: MTD → UBI → UBIFS. Never put ext4 directly on raw NAND.</li>
        <li>MCUs: use LittleFS or NVS — designed to survive power loss.</li>
      </ul>`,
  },
  filesystems: {
    label: 'Filesystems',
    summary: 'ext4, squashfs, f2fs, UBIFS, LittleFS.',
    details: `<table><tr><th>FS</th><th>Use when</th></tr>
        <tr><td>squashfs</td><td>read-only rootfs, compressed, never wears</td></tr>
        <tr><td>ext4</td><td>data on eMMC/SD, journaled</td></tr>
        <tr><td>f2fs</td><td>optimised for flash with an FTL</td></tr>
        <tr><td>UBIFS</td><td>raw NAND</td></tr>
        <tr><td>LittleFS</td><td>MCUs, power-loss safe</td></tr></table>`,
  },
  'power-loss': {
    label: 'Power-loss safety',
    summary: 'Write temp → fsync → rename.',
    details: `<pre><code>write(tmp_fd, data, len);
fsync(tmp_fd);              // data reaches the disk
close(tmp_fd);
rename("cfg.tmp", "cfg");   // atomic
fsync(dir_fd);              // directory metadata reaches the disk</code></pre>
      <ul>
        <li>Always keep a backup copy + a checksum/CRC to detect corrupted files.</li>
        <li>Test by cutting the power automatically thousands of times (relay + script).</li>
      </ul>`,
  },
};

export default en;
