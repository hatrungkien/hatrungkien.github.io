import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  tooling: {
    label: 'Tools & process',
    summary: 'Toolchains, CMake, Git, CI, Docker, scripting.',
    details: `<p>Good tools turn repetitive work into a single command — and turn "works on my machine" into "works everywhere".</p>`,
  },
  toolchain: {
    label: 'Cross toolchains',
    summary: 'GCC/Clang, sysroots, ABIs.',
    details: `<ul>
        <li>Triplet names: <code>aarch64-linux-gnu</code>, <code>arm-none-eabi</code> (bare metal).</li>
        <li>The sysroot must match the libraries on the target (glibc/musl version).</li>
        <li>ABI: hard-float vs soft-float, the right <code>-mcpu</code>/<code>-march</code> for the core.</li>
        <li><code>arm-none-eabi-size</code>, <code>nm --size-sort</code> and the map file to track size.</li>
      </ul>`,
  },
  cmake: {
    label: 'CMake',
    summary: 'One codebase, many targets.',
    details: `<ul>
        <li>A separate toolchain file; the same code builds for the host (tests) and the target.</li>
        <li>Target-based: <code>target_link_libraries</code>, <code>target_compile_options</code> instead of global variables.</li>
        <li>CMakePresets.json so everyone uses the same configuration.</li>
      </ul>`,
  },
  'git-ci': {
    label: 'Git & CI',
    summary: 'GitLab CI, reviews, releases.',
    details: `<ul>
        <li>Every merge request: build every target, unit tests, static analysis.</li>
        <li>Small commits with messages that explain "why".</li>
        <li>Release tags tied to artifacts (binary + symbols + SBOM).</li>
      </ul>`,
  },
  docker: {
    label: 'Docker',
    summary: 'Reproducible build environments.',
    details: `<ul>
        <li>A build image with a pinned toolchain version — shared by developers and CI.</li>
        <li>Mount the source into the container; keep the sstate/ccache in a volume.</li>
      </ul>`,
  },
  scripting: {
    label: 'Shell & Python',
    summary: 'Automating builds, flashing, tests, log analysis.',
    details: `<ul>
        <li>Shell: <code>set -euo pipefail</code>, quote variables, <code>shellcheck</code>.</li>
        <li>Python: pyserial, pytest for HIL, bulk log analysis.</li>
      </ul>`,
  },
  ide: {
    label: 'IDEs & editors',
    summary: 'VS Code, CLion, clangd.',
    details: `<ul>
        <li><code>compile_commands.json</code> + clangd for accurate code navigation even when cross-compiling.</li>
        <li>Cortex-Debug / CLion embedded to debug through a GDB server.</li>
      </ul>`,
  },
};

export default en;
