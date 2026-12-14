import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  hardware: {
    label: 'Hardware foundations',
    summary: 'Understand the chip you are programming: CPU, memory, buses, interrupts, DMA, clocks, power.',
    details: `<p>The biggest difference between a good and an average embedded programmer: the good one <strong>can picture what is happening on the silicon</strong> when a line of code runs. You don't need to design circuits, but you must be able to read schematics and datasheets.</p>`,
  },
  'mcu-mpu': {
    label: 'MCU vs MPU / SoC',
    summary: 'When to use a microcontroller + RTOS, and when you need Linux.',
    details: `<table><tr><th></th><th>MCU</th><th>MPU / SoC</th></tr>
        <tr><td>Examples</td><td>Cortex-M, ESP32, small RISC-V</td><td>Cortex-A, Rockchip, i.MX, Jetson</td></tr>
        <tr><td>Memory</td><td>On-chip flash + SRAM (KB to a few MB)</td><td>External DDR, eMMC/NAND (GB)</td></tr>
        <tr><td>MMU</td><td>No (may have an MPU)</td><td>Yes → runs Linux</td></tr>
        <tr><td>Boot time</td><td>ms</td><td>seconds</td></tr>
        <tr><td>Real-time</td><td>Hard, easy to guarantee</td><td>Difficult (needs PREEMPT_RT or a companion core)</td></tr></table>
        <p>Modern products often combine both: an SoC running Linux for UI/networking/OTA, and a companion MCU for the real-time parts (motors, sensors, radios).</p>`,
  },
  'memory-map': {
    label: 'Memory map & buses',
    summary: 'Every peripheral is just an address range.',
  },
  mmio: {
    label: 'Memory-mapped I/O',
    summary: 'Peripheral registers sit on the bus like memory.',
    details: `<ul>
            <li>Writing to address <code>0x4002_0014</code> = controlling a GPIO pin. Register reads/writes must go through <code>volatile</code> pointers.</li>
            <li>Some registers have side effects when read (read-to-clear flags) — don't read them "just to look" in the debugger.</li>
            <li>Read-modify-write on a shared register is not atomic → use set/clear registers (BSRR) or disable interrupts.</li>
          </ul>`,
  },
  'bus-matrix': {
    label: 'Bus matrix (AHB/APB/AXI)',
    summary: 'Who can access whom, and how fast.',
    details: `<ul>
            <li>The CPU, DMA, USB and Ethernet are all "masters" competing for the bus.</li>
            <li>Slow peripherals sit on APB behind a bridge — every access costs many cycles.</li>
            <li>Not every RAM region is reachable by DMA (for example CCM/DTCM on STM32) — read the bus matrix in the reference manual carefully.</li>
          </ul>`,
  },
  cache: {
    label: 'Cache & alignment',
    summary: 'Faster, but you must understand it to avoid getting bitten.',
    details: `<ul>
            <li>Cache lines are usually 32/64 bytes. DMA buffers should be aligned and sized in multiples of the cache line.</li>
            <li>Unaligned access: slow on some cores, a <strong>fault</strong> on others.</li>
            <li>False sharing: two threads' variables in the same cache line → mysterious performance drops.</li>
          </ul>`,
  },
  interrupts: {
    label: 'Interrupts',
    summary: 'How the hardware "calls" the software.',
  },
  nvic: {
    label: 'NVIC & priorities',
    summary: 'Priorities, preemption, nested interrupts.',
    details: `<ul>
            <li>On Cortex-M, a <strong>smaller priority number = higher priority</strong>. A classic mistake when configuring an RTOS.</li>
            <li>Priorities are split into group (preemption) priority and sub-priority.</li>
            <li>RTOSes usually forbid calling their APIs from ISRs with a priority above <code>configMAX_SYSCALL_INTERRUPT_PRIORITY</code>.</li>
          </ul>`,
  },
  'isr-rules': {
    label: 'Rules for writing ISRs',
    summary: 'Short, non-blocking, no allocation.',
    details: `<ul>
            <li>An ISR only records the event + pushes data into a queue/ring buffer; heavy work goes to a task/bottom half.</li>
            <li>No <code>printf</code>, no <code>malloc</code>, no mutexes.</li>
            <li>Clear interrupt flags in the right place — clearing late on a slow bus can make the interrupt repeat (read the register back to "flush" the write).</li>
            <li>Variables shared between an ISR and main: <code>volatile</code> + a critical section or atomics.</li>
          </ul>`,
  },
  latency: {
    label: 'Interrupt latency & jitter',
    summary: "Measure with a GPIO + oscilloscope, don't guess.",
    details: `<p>Toggle a GPIO on ISR entry/exit and measure it on an oscilloscope: you immediately see latency, execution time and jitter. Things that make latency worse: long interrupts-off regions, flash wait states, cache misses, other higher-priority ISRs.</p>`,
  },
  dma: {
    label: 'DMA',
    summary: 'Moving data without the CPU.',
  },
  'dma-basics': {
    label: 'Modes & configuration',
    summary: 'Memory↔peripheral, normal/circular, bursts.',
    details: `<ul>
            <li>Three directions: peripheral→memory (ADC, UART RX), memory→peripheral (SPI TX, DAC), memory→memory.</li>
            <li><strong>Circular mode</strong> + half/full transfer interrupts = continuous reception without dropping samples.</li>
            <li>Choose the right data width (byte/half/word) at both ends; a wrong width = "weird" data.</li>
            <li>Bursts increase bandwidth but come with alignment requirements.</li>
          </ul>`,
  },
  'dma-double': {
    label: 'Double buffering',
    summary: 'The CPU processes buffer A while the DMA fills buffer B.',
    details: `<p>A design pattern for audio, ADCs and cameras: the DMA writes into one half, the CPU processes the other, and they swap roles at every half/complete interrupt. The critical condition: <strong>the time to process one half &lt; the time for the DMA to fill the other half</strong> — with a safety margin.</p>`,
  },
  'dma-cache': {
    label: 'Cache coherency',
    summary: 'The hardest DMA bug on Cortex-M7/A.',
    details: `<ul>
            <li>The DMA writes straight to RAM, the CPU reads from the cache → it sees stale data. You must <strong>invalidate</strong> before reading.</li>
            <li>The CPU writes into the cache, the DMA reads RAM → it sends stale data. You must <strong>clean</strong> before starting the DMA.</li>
            <li>Buffers not aligned to cache lines: an invalidate can wipe out the data of a neighbouring variable.</li>
            <li>Another solution: put DMA buffers in a non-cacheable region using the MPU.</li>
            <li>On Linux: use the DMA API (<code>dma_map_single</code>, <code>dma_alloc_coherent</code>) — don't manage the cache yourself.</li>
          </ul>`,
  },
  'clock-power': {
    label: 'Clocks & power',
    summary: 'PLLs, the clock tree, low-power modes.',
    details: `<ul>
        <li>A peripheral that "doesn't work" — half the time its clock was never enabled.</li>
        <li>The clock tree determines UART baud rates, SPI speeds and timer accuracy. A wrong PLL = everything else is wrong too.</li>
        <li>Low power: sleep / stop / standby — what each mode loses (RAM, peripherals, wake-up sources).</li>
        <li>Measure real current consumption with a power analyzer or a shunt resistor + oscilloscope; the datasheet only gives ideal conditions.</li>
        <li>Brown-out reset: set the threshold so the chip doesn't run "half awake" when the voltage sags.</li>
      </ul>`,
  },
  datasheet: {
    label: 'Reading datasheets & schematics',
    summary: 'The most underrated skill.',
    details: `<ul>
        <li>Datasheet (electrical, pins, timing) ≠ reference manual (registers) ≠ errata (silicon bugs) — <strong>always read the errata</strong>.</li>
        <li>Timing diagrams: setup/hold times, maximum frequency, sampling edge.</li>
        <li>Schematics: look for pull-ups/pull-downs, level shifters, strap pins that affect the boot mode, the supply for each block.</li>
        <li>Absolute maximum ratings are not operating conditions.</li>
      </ul>`,
  },
};

export default en;
