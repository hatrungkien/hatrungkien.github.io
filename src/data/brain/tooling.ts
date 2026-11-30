import type { BrainNode } from './types';

export const tooling: BrainNode = {
  id: 'tooling',
  label: 'Công cụ & quy trình',
  summary: 'Toolchain, CMake, Git, CI, Docker, script.',
  details: `<p>Công cụ tốt biến những việc lặp lại thành một lệnh — và giúp "chạy được trên máy tôi" trở thành "chạy được ở mọi nơi".</p>`,
  children: [
    {
      id: 'toolchain',
      label: 'Cross toolchain',
      summary: 'GCC/Clang, sysroot, ABI.',
      posts: ['cross-compile-toolchain-cmake'],
      details: `<ul>
        <li>Tên triplet: <code>aarch64-linux-gnu</code>, <code>arm-none-eabi</code> (bare-metal).</li>
        <li>Sysroot phải khớp thư viện trên target (glibc/musl version).</li>
        <li>ABI: hard-float vs soft-float, <code>-mcpu</code>/<code>-march</code> đúng core.</li>
        <li><code>arm-none-eabi-size</code>, <code>nm --size-sort</code>, map file để theo dõi kích thước.</li>
      </ul>`,
    },
    {
      id: 'cmake',
      label: 'CMake',
      summary: 'Một codebase, nhiều target.',
      posts: ['cross-compile-toolchain-cmake'],
      details: `<ul>
        <li>Toolchain file tách riêng; cùng code build cho host (test) và target.</li>
        <li>Target-based: <code>target_link_libraries</code>, <code>target_compile_options</code> thay vì biến toàn cục.</li>
        <li>CMakePresets.json để mọi người dùng cùng cấu hình.</li>
      </ul>`,
    },
    {
      id: 'git-ci',
      label: 'Git & CI',
      summary: 'GitLab CI, review, release.',
      details: `<ul>
        <li>Mỗi merge request: build mọi target, unit test, static analysis.</li>
        <li>Commit nhỏ, message giải thích "vì sao".</li>
        <li>Tag release gắn với artifact (binary + symbol + SBOM).</li>
      </ul>`,
    },
    {
      id: 'docker',
      label: 'Docker',
      summary: 'Môi trường build tái lập.',
      details: `<ul>
        <li>Image build chứa toolchain cố định version — dev và CI dùng chung.</li>
        <li>Mount source vào container; cache sstate/ccache ra volume.</li>
      </ul>`,
    },
    {
      id: 'scripting',
      label: 'Shell & Python',
      summary: 'Tự động hoá build, flash, test, phân tích log.',
      details: `<ul>
        <li>Shell: <code>set -euo pipefail</code>, quote biến, <code>shellcheck</code>.</li>
        <li>Python: pyserial, pytest cho HIL, phân tích log hàng loạt.</li>
      </ul>`,
    },
    {
      id: 'ide',
      label: 'IDE & editor',
      summary: 'VS Code, CLion, clangd.',
      details: `<ul>
        <li><code>compile_commands.json</code> + clangd để điều hướng code chính xác kể cả khi cross-compile.</li>
        <li>Cortex-Debug / CLion embedded để debug qua GDB server.</li>
      </ul>`,
    },
  ],
};
