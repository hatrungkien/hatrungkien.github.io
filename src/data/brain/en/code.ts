import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  code: {
    label: 'C/C++ & code quality',
    summary: 'Language, concurrency, patterns, testing, static analysis.',
    details: `<p>Embedded code lives for 10 years on customers' devices; fixing bugs over OTA is expensive. Code quality is a product feature.</p>`,
  },
  'c-lang': {
    label: 'C for embedded',
    summary: 'volatile, UB, bit manipulation, struct layout.',
  },
  volatile: {
    label: 'volatile & barriers',
    summary: 'volatile ≠ atomic ≠ memory barrier.',
    details: `<ul>
            <li><code>volatile</code>: forces the compiler to really read/write every time — for hardware registers and ISR variables.</li>
            <li>It guarantees neither atomicity nor ordering with respect to other CPUs/DMA.</li>
            <li>When you need real ordering: <code>__DMB()</code>/<code>__DSB()</code> on ARM, C11 <code>atomic_*</code>, or <code>smp_mb()</code> in the kernel.</li>
          </ul>`,
  },
  ub: {
    label: 'Undefined behaviour',
    summary: 'What the compiler is allowed to "optimise" away.',
    details: `<ul>
            <li>Signed overflow, shifting by ≥ the type's width, reading uninitialised variables, strict aliasing violations.</li>
            <li>Code that "works" at <code>-O0</code> but breaks at <code>-O2</code> is usually UB.</li>
            <li>Use <code>memcpy</code> to reinterpret data instead of casting pointers.</li>
          </ul>`,
  },
  'bits-structs': {
    label: 'Bits & struct layout',
    summary: 'Endianness, padding, packed.',
    details: `<ul>
            <li>Bitfields are compiler-dependent — don't use them to map protocols or registers when portability matters.</li>
            <li>Structs have padding; <code>__attribute__((packed))</code> can cause unaligned accesses.</li>
            <li>Serialise by hand byte by byte, and specify the protocol's endianness clearly.</li>
            <li><code>static_assert(sizeof(hdr_t) == 16)</code> to catch layout changes.</li>
          </ul>`,
  },
  'memory-mgmt': {
    label: 'Memory management',
    summary: 'Static allocation, pools, avoiding heap fragmentation.',
    details: `<ul>
            <li>MCUs: static allocation or fixed-size memory pools; the heap only during initialisation.</li>
            <li>Measure real stack usage (stack painting, high-water marks) instead of guessing.</li>
            <li>Linux: track RSS over days to catch slow leaks.</li>
          </ul>`,
  },
  'cpp-embedded': {
    label: 'C++ for embedded',
    summary: 'RAII, zero-cost abstractions, no exceptions.',
    details: `<ul>
        <li><strong>RAII</strong> for every resource: fds, sockets, mutex locks, handles.</li>
        <li><code>constexpr</code>, <code>enum class</code>, <code>std::array</code>, <code>std::optional</code>, <code>std::span</code> — safety at no extra cost.</li>
        <li>MCUs usually disable exceptions and RTTI (<code>-fno-exceptions -fno-rtti</code>); return errors with <code>expected</code>/error codes.</li>
        <li>Templates avoid virtual calls but increase code size — measure the binary with <code>size</code>.</li>
        <li><code>std::unique_ptr</code> by default; <code>shared_ptr</code> only when ownership is truly shared.</li>
      </ul>`,
  },
  concurrency: {
    label: 'Concurrency',
    summary: 'Atomics, memory orders, lock-free.',
    details: `<ul>
        <li>A data race is UB in C11/C++11 — not "occasionally wrong".</li>
        <li>An SPSC ring buffer with acquire/release <code>atomic</code>s: the standard pattern between an ISR and a task.</li>
        <li>Reducing shared state matters more than choosing a clever lock — message passing first, mutexes second.</li>
        <li>ThreadSanitizer on the host to find races.</li>
      </ul>`,
  },
  patterns: {
    label: 'Design patterns',
    summary: 'State, observer, command, adapter, HAL.',
    details: `<ul>
        <li><strong>HAL / driver interfaces</strong>: separate logic from hardware so it can be tested on a PC.</li>
        <li><strong>State machines</strong>: wash/dry cycles, connections, OTA.</li>
        <li><strong>Observer / pub-sub</strong>: device events → automations → notifications.</li>
        <li><strong>Command queues</strong>: commands to Zigbee/Z-Wave devices with retries and timeouts.</li>
        <li><strong>Adapter</strong>: bringing several camera brands behind one interface.</li>
      </ul>`,
  },
  testing: {
    label: 'Testing',
    summary: 'Unit tests on the host, HIL, field tests.',
  },
  'unit-test': {
    label: 'Unit tests on the host',
    summary: 'Fast, run in CI.',
    details: `<ul>
            <li>GoogleTest/GoogleMock (C++), Unity/CMock or Ceedling (C).</li>
            <li>Prioritise testing protocol parsers, state machines, rule engines and OTA logic.</li>
            <li>A fake HAL replaces the hardware; test the error paths too (timeouts, NACKs, bad CRCs).</li>
          </ul>`,
  },
  hil: {
    label: 'Hardware-in-the-loop',
    summary: 'Automated tests on real boards.',
    details: `<ul>
            <li>A rack of boards + power relays + UART + Python scripts (pytest) driving them.</li>
            <li>Simulate power loss, network loss, failing sensors.</li>
            <li>Run soak tests for several days before every release.</li>
          </ul>`,
  },
  sanitizers: {
    label: 'Sanitizers & fuzzing',
    summary: 'ASan, UBSan, TSan, libFuzzer.',
    details: `<p>Build the host version with <code>-fsanitize=address,undefined</code> and run every test. Fuzz the parsers that receive data from the network/radios — they find crashes the test authors never thought of.</p>`,
  },
  'static-analysis': {
    label: 'Static analysis & MISRA',
    summary: 'Catching bugs before running the code.',
    details: `<ul>
        <li><code>-Wall -Wextra -Werror</code> from the very start of the project.</li>
        <li>clang-tidy and cppcheck in CI; MISRA C/C++ or CERT for high-safety products.</li>
        <li>Don't apply it blindly — every deviation needs a recorded reason.</li>
      </ul>`,
  },
  'clean-code': {
    label: 'Clean code & style guides',
    summary: 'Code written for other people to read.',
    details: `<ul>
        <li>Meaningful names with units: <code>timeout_ms</code>, <code>temp_cx10</code>.</li>
        <li>Functions do one thing; handle errors at the top of the function (guard clauses).</li>
        <li>A good style guide explains <em>why</em>, has do/don't examples, and is automated with formatters/linters.</li>
        <li>I proposed and built a coding style guide for an internal scripting language at LG.</li>
      </ul>`,
  },
};

export default en;
