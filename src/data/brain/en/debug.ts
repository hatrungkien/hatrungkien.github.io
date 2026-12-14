import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  debug: {
    label: 'Debugging & measurement',
    summary: 'From printf to JTAG, logic analyzers and oscilloscopes.',
    details: `<p>The most important skill of an embedded engineer. Real bugs usually only happen in the field, after days of running, at the boundary between software and hardware. The principle: <strong>measure, don't guess</strong>.</p>`,
  },
  instruments: {
    label: 'Instruments',
    summary: 'Seeing the real signals.',
  },
  'logic-analyzer': {
    label: 'Logic analyzer',
    summary: 'Decoding digital protocols over time.',
    details: `<ul>
            <li>Records many digital channels at once and decodes UART/I2C/SPI/CAN/1-Wire into bytes.</li>
            <li>Sample at ≥ 4–10 times the signal frequency.</li>
            <li>Tip: add a "debug" GPIO toggled at key points in the code → see code and bus on the same time axis.</li>
            <li>Tools: Saleae Logic, sigrok/PulseView with cheap analyzers.</li>
            <li>It cannot see analog problems (ringing, wrong voltage levels) — that is when you need an oscilloscope.</li>
          </ul>`,
  },
  oscilloscope: {
    label: 'Oscilloscope',
    summary: 'Seeing the real analog waveform.',
    details: `<ul>
            <li>Measures voltage levels, rise/fall times, ringing, glitches, supply noise.</li>
            <li><strong>Triggering</strong> is the key skill: edge, pulse width, protocol triggers, single shot.</li>
            <li>x10 probes, the shortest possible ground clip — a long ground lead creates fake ringing.</li>
            <li>Scope bandwidth ≥ 3–5 times the signal frequency (based on edge times).</li>
            <li>Measure supply dips when WiFi/4G/motors switch on — the cause of many "random" resets.</li>
          </ul>`,
  },
  'multimeter-power': {
    label: 'Multimeters & current measurement',
    summary: 'Measuring voltage, continuity, current consumption.',
    details: `<ul>
            <li>Check every power rail before suspecting the firmware.</li>
            <li>Measuring sleep current needs dedicated tools (Power Profiler, Joulescope) because of the µA–A range.</li>
          </ul>`,
  },
  'jtag-swd': {
    label: 'JTAG / SWD',
    summary: 'Debugging directly on the chip.',
    details: `<ul>
        <li>Probes: J-Link, ST-Link, CMSIS-DAP; software: OpenOCD, pyOCD, the J-Link GDB server.</li>
        <li>Breakpoints, watchpoints (stop when a variable is written), viewing peripheral registers.</li>
        <li>HardFaults: read the stacked PC/LR and the CFSR/HFSR registers to learn what failed and where.</li>
        <li>SWO/ITM, RTT: high-speed logging without a UART.</li>
      </ul>`,
  },
  gdb: {
    label: 'GDB & core dumps',
    summary: 'Debugging user-space crashes.',
    details: `<pre><code>gdb-multiarch ./app core
(gdb) bt full
(gdb) thread apply all bt</code></pre>
      <ul>
        <li>Keep binaries with symbols for every release.</li>
        <li><code>gdbserver :2345 ./app</code> on the board, <code>target remote</code> from the PC.</li>
      </ul>`,
  },
  'kernel-debug': {
    label: 'Kernel debugging',
    summary: 'Panics, oopses, ftrace, pstore.',
    details: `<ul>
        <li><code>pstore/ramoops</code> keeps logs across reboots.</li>
        <li><code>decode_stacktrace.sh</code> with the vmlinux of the exact build.</li>
        <li><code>ftrace</code>/<code>trace-cmd</code> for latency, scheduling, IRQs.</li>
        <li><code>dynamic_debug</code> enables driver logs at runtime.</li>
      </ul>`,
  },
  perf: {
    label: 'Performance & memory',
    summary: 'perf, strace, valgrind, heaptrack.',
    details: `<ul>
        <li><code>perf top</code>/<code>perf record</code> to find CPU hot spots.</li>
        <li><code>strace -f -tt</code> to see what a process is waiting on.</li>
        <li>Leaks: track RSS over days; Valgrind/ASan/heaptrack on the host.</li>
        <li>Record numbers before and after every optimisation.</li>
      </ul>`,
  },
  intermittent: {
    label: 'Intermittent bugs',
    summary: 'A method for bugs that cannot be reproduced.',
    details: `<ol>
        <li>Collect: version, uptime, environment, logs before the failure — from many devices.</li>
        <li>Look for what they share: hardware batch, temperature, configuration, timing.</li>
        <li>Increase the frequency: stress tests, heat, power cuts, reduced resources.</li>
        <li>Add instrumentation, and keep hypotheses that can be disproved.</li>
        <li>After fixing: prove it by running longer than the old failure interval.</li>
      </ol>`,
  },
};

export default en;
