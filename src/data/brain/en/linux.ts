import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  linux: {
    label: 'Embedded Linux',
    summary: 'Boot, kernel, drivers, build systems, user space.',
    details: `<p>The foundation of the products I have worked on: smart home hubs on ARM, a camera hub on the NanoPi R6S/Jetson Nano. The principles: <strong>reproducible builds, boots that survive power loss, logs that outlive a dead device</strong>.</p>`,
  },
  'boot-chain': {
    label: 'Boot chain',
    summary: 'ROM → SPL → U-Boot → kernel → init.',
  },
  uboot: {
    label: 'U-Boot',
    summary: 'The most popular bootloader.',
    details: `<ul>
            <li>Environment variables (<code>bootcmd</code>, <code>bootargs</code>) decide where to boot from and with which kernel parameters.</li>
            <li><code>bootcount</code> + <code>altbootcmd</code> are the basis for A/B rollback.</li>
            <li>Production builds: disable or password-protect the U-Boot console, <code>bootdelay=0</code>.</li>
            <li>FIT images bundle kernel + DTB + initramfs and can be signed.</li>
          </ul>`,
  },
  'kernel-cmdline': {
    label: 'Kernel & cmdline',
    summary: 'Kernel configuration and boot parameters.',
    details: `<ul>
            <li>Keep the <code>defconfig</code> in git; use <code>make savedefconfig</code> after changes.</li>
            <li><code>console=ttyS2,1500000 root=/dev/mmcblk0p2 rootwait ro</code></li>
            <li><code>panic=5</code> to reboot automatically after a panic; lower the <code>loglevel</code> in production.</li>
          </ul>`,
  },
  init: {
    label: 'Init & systemd',
    summary: 'Starting and supervising services.',
    details: `<ul>
            <li>systemd: dependencies, restart policies, cgroup resource limits, a watchdog per service (<code>WatchdogSec=</code>).</li>
            <li>Small devices: BusyBox init / runit are enough and boot faster.</li>
            <li><code>systemd-analyze blame</code> to optimise boot time.</li>
          </ul>`,
  },
  'device-tree': {
    label: 'Device tree',
    summary: 'Hardware descriptions separate from driver code.',
    details: `<ul>
        <li>A node with a <code>compatible</code> → the kernel finds a matching driver.</li>
        <li>Changing a GPIO pin, enabling a UART, declaring an I2C chip — usually only the DTS changes.</li>
        <li>Overlays (<code>.dtbo</code>) for hardware variants or expansion boards.</li>
        <li>Debugging: <code>/proc/device-tree</code>, <code>dtc -I fs /proc/device-tree</code>.</li>
      </ul>`,
  },
  drivers: {
    label: 'Kernel drivers',
    summary: 'Platform drivers, char devices, sysfs.',
    details: `<ul>
        <li>Platform drivers: <code>probe()</code> gets resources from the DT through <code>devm_*</code> (released automatically).</li>
        <li>Talking to user space: a char device (<code>read/write/ioctl</code>), sysfs attributes, or a standard subsystem (IIO, input, LED, hwmon).</li>
        <li>Prefer an existing subsystem before writing your own char device.</li>
        <li>Never sleep while holding a spinlock or in a hard IRQ.</li>
      </ul>`,
  },
  'build-systems': {
    label: 'Build systems',
    summary: 'Yocto, Buildroot, OpenWRT.',
  },
  yocto: {
    label: 'Yocto Project',
    summary: 'Layers, recipes, bbappends.',
    details: `<ul>
            <li>Create your own layer (<code>meta-mycompany</code>) and don't edit upstream layers — use <code>.bbappend</code>.</li>
            <li>A shared sstate-cache and download dir make rebuilds much faster.</li>
            <li><code>bitbake -e</code> shows the final value of variables; <code>devtool</code> for quick source changes.</li>
            <li>Build an SDK: <code>bitbake &lt;image&gt; -c populate_sdk</code>.</li>
          </ul>`,
  },
  buildroot: {
    label: 'Buildroot',
    summary: 'Simple, fast, small images.',
    details: `<ul>
            <li>One <code>defconfig</code> file describes the whole system — easy for a small team to understand.</li>
            <li><code>BR2_EXTERNAL</code> keeps your own packages and boards outside the Buildroot tree.</li>
            <li>Big toolchain/config changes usually require a rebuild from scratch.</li>
          </ul>`,
  },
  openwrt: {
    label: 'OpenWRT',
    summary: 'When the device is a router/gateway.',
    details: `<ul>
            <li>A network stack, firewall, UCI config and opkg packages out of the box.</li>
            <li>procd manages services; ubus provides IPC between daemons.</li>
            <li>A good fit for IoT gateways that need many networking features.</li>
          </ul>`,
  },
  porting: {
    label: 'Board porting',
    summary: 'Bringing Linux up on a new board.',
    details: `<ol>
        <li>Get the UART console working first.</li>
        <li>A stable bootloader + DDR (memtest).</li>
        <li>Boot from eMMC/SD with a clear partition layout (boot, rootfs A/B, data).</li>
        <li>Networking, RTC, watchdog, USB.</li>
        <li>Product-specific peripherals: 4G modules, Zigbee/Z-Wave radios, cameras, GPU/NPU.</li>
        <li>Stress tests: heat, power loss, long runs.</li>
      </ol>
      <p>When an old mainboard reaches end of life, the hardest part is keeping the same behaviour for thousands of devices already in the field.</p>`,
  },
  userspace: {
    label: 'System user space',
    summary: 'Processes, signals, IPC, resource limits.',
    details: `<ul>
        <li>Handle <code>SIGTERM</code> to stop cleanly; <code>SIGPIPE</code> when writing to a closed socket.</li>
        <li>IPC: Unix sockets, D-Bus, shared memory + eventfd for large data.</li>
        <li>Limits with cgroups: <code>MemoryMax</code>, <code>CPUQuota</code>.</li>
        <li>OOM killer: set <code>oom_score_adj</code> so important services are killed last.</li>
      </ul>`,
  },
};

export default en;
