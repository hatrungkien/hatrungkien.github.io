import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  rtos: {
    label: 'Bare-metal & RTOS',
    summary: 'Superloops, event loops, schedulers, Zephyr, FreeRTOS.',
    details: `<p>The first question is not "which RTOS?" but <strong>"do we need an RTOS at all?"</strong>. Many products work best with a single, carefully designed thread.</p>`,
  },
  'single-thread': {
    label: 'Single thread',
    summary: 'Superloops and event loops — simplicity is strength.',
  },
  superloop: {
    label: 'Superloop',
    summary: 'while(1) + polling + interrupts.',
    details: `<pre><code>int main(void) {
  hw_init();
  for (;;) {
    sensors_poll();
    protocol_process();
    ui_update();
    wdt_kick();
    __WFI();   // sleep until an interrupt
  }
}</code></pre>
          <ul>
            <li>Pros: easy to understand, easy to debug, no race conditions between tasks.</li>
            <li>Cons: one long-running function delays the whole loop → every function must be <strong>non-blocking</strong>.</li>
          </ul>`,
  },
  'event-loop': {
    label: 'Event loop & reactor',
    summary: 'epoll/libuv/sd-event on Linux, an event queue on MCUs.',
    details: `<ul>
            <li>One thread waits on many event sources (sockets, timers, UART, signals) with <code>epoll</code>/<code>poll</code>.</li>
            <li>Each handler finishes quickly and returns control; heavy work goes to a worker thread or is split up.</li>
            <li>State lives in state machines instead of on a thread's stack.</li>
            <li>No mutexes needed for data only the loop touches → a whole class of bugs disappears.</li>
          </ul>`,
  },
  'state-machine': {
    label: 'State machines',
    summary: 'How to organise non-blocking logic.',
    details: `<ul>
            <li>A table of (state, event) → (action, next state). Draw a UML state diagram before coding.</li>
            <li>Hierarchical state machines (HSM) for complex logic — child states inherit their parent's handling.</li>
            <li>Log every state transition: debugging in the field becomes much easier.</li>
          </ul>`,
  },
  scheduling: {
    label: 'Scheduling',
    summary: 'Preemption, priorities, time slicing.',
  },
  priority: {
    label: 'Priority & preemption',
    summary: 'A higher-priority task always runs first.',
    details: `<ul>
            <li>Rate-monotonic: a shorter period → a higher priority.</li>
            <li>High-priority tasks must not busy-loop — they will "starve" the other tasks.</li>
            <li>Measure each task's CPU load (runtime stats) to know how much headroom is left.</li>
          </ul>`,
  },
  'priority-inversion': {
    label: 'Priority inversion',
    summary: 'A low-priority task holds a mutex, a high-priority task waits.',
    details: `<p>Task L holds a mutex, task H waits for it, and task M (unrelated) hogs the CPU → H is blocked indefinitely. The famous bug on Mars Pathfinder.</p>
          <ul><li>The fix: mutexes with <strong>priority inheritance</strong> (Zephyr and FreeRTOS mutexes both support it; semaphores don't).</li>
          <li>Keep critical sections as short as possible.</li></ul>`,
  },
  'sync-primitives': {
    label: 'Mutexes, semaphores, queues',
    summary: 'Choosing the right synchronisation tool.',
    details: `<ul>
            <li><strong>Mutex</strong>: protects a resource, has an owner, has priority inheritance.</li>
            <li><strong>Semaphore</strong>: signals events (ISR → task).</li>
            <li><strong>Message queue</strong>: passes data + synchronises — usually the safest choice.</li>
            <li>Deadlock: always take multiple locks in the same order.</li>
          </ul>`,
  },
  zephyr: {
    label: 'Zephyr RTOS',
    summary: 'A modern RTOS that brings the Linux mindset to MCUs.',
  },
  'zephyr-dt': {
    label: 'Devicetree & Kconfig',
    summary: 'Hardware described in DT, features enabled in Kconfig.',
    details: `<ul>
            <li>A board <code>.dts</code> file + an <code>app.overlay</code> per application.</li>
            <li>Unlike Linux: the DT is <strong>processed at build time</strong> into C macros, not parsed at runtime.</li>
            <li>Getting a device: <code>DEVICE_DT_GET(DT_NODELABEL(i2c1))</code>; always check <code>device_is_ready()</code>.</li>
            <li><code>prj.conf</code> holds Kconfig: <code>CONFIG_GPIO=y</code>, <code>CONFIG_LOG=y</code>...</li>
          </ul>
          <pre><code>&amp;i2c1 {
  status = "okay";
  sensor: bme280@76 { compatible = "bosch,bme280"; reg = &lt;0x76&gt;; };
};</code></pre>`,
  },
  'zephyr-west': {
    label: 'west & building',
    summary: 'Managing the workspace, building, flashing, debugging.',
    details: `<pre><code>west init -m https://github.com/zephyrproject-rtos/zephyr zp
cd zp && west update
west build -b nrf52840dk/nrf52840 app -p
west flash
west debug</code></pre>
          <p>The <code>west.yml</code> manifest pins the versions of Zephyr and its modules — similar to a Yocto repo manifest.</p>`,
  },
  'zephyr-kernel': {
    label: 'Kernel services',
    summary: 'Threads, workqueues, k_msgq, k_timer, k_poll.',
    details: `<ul>
            <li><code>K_THREAD_DEFINE</code> creates static threads — stacks allocated at build time, no heap fragmentation.</li>
            <li><strong>Workqueues</strong> (<code>k_work</code>): the standard way to push work from an ISR to thread context.</li>
            <li><code>k_msgq</code>, <code>k_fifo</code>, <code>k_sem</code>, <code>k_mutex</code> (with priority inheritance).</li>
            <li>Cooperative threads (negative priority) are not preempted by other threads.</li>
          </ul>`,
  },
  'zephyr-subsys': {
    label: 'Subsystems',
    summary: 'Logging, shell, settings, BLE, MCUboot.',
    details: `<ul>
            <li><code>LOG_MODULE_REGISTER</code> + a UART/RTT backend; deferred logging doesn't slow ISRs down.</li>
            <li>A shell over UART: type debug commands directly on the device.</li>
            <li>Settings + NVS/ZMS: persistent configuration in flash.</li>
            <li>A full Bluetooth LE stack, networking (IPv6, Thread, MQTT).</li>
            <li><strong>MCUboot</strong> + mcumgr: a bootloader with signed images and swapping for safe OTA.</li>
          </ul>`,
  },
  freertos: {
    label: 'FreeRTOS',
    summary: 'The most popular compact kernel.',
    details: `<ul>
        <li>Just a kernel: tasks, queues, semaphores, timers — drivers and stacks must be integrated yourself (or come from the chip vendor's SDK).</li>
        <li><code>configASSERT</code>, the stack overflow hook, the malloc failed hook — enable them all during development.</li>
        <li>Functions called from ISRs must have the <code>FromISR</code> suffix and handle <code>xHigherPriorityTaskWoken</code>.</li>
        <li>Check remaining stack: <code>uxTaskGetStackHighWaterMark()</code>.</li>
      </ul>`,
  },
  'timers-watchdog': {
    label: 'Timers & watchdog',
    summary: 'Measuring time and recovering automatically.',
    details: `<ul>
        <li>Don't compare ticks directly when they can wrap: use <code>(int32_t)(now - deadline) &gt;= 0</code>.</li>
        <li>Only kick the watchdog when <strong>every important task</strong> has reported that it is alive — never in a timer ISR.</li>
        <li>Record the reset reason (watchdog, brown-out, software) and send it to the server.</li>
      </ul>`,
  },
};

export default en;
