import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  career: {
    label: 'Professional skills',
    summary: 'Product thinking, process, leadership, working internationally.',
    details: `<p>After a while, technical skills become a prerequisite. What sets seasoned engineers apart is <strong>product thinking and the ability to help the whole team work well</strong>.</p>`,
  },
  'product-thinking': {
    label: 'Product thinking',
    summary: 'Mass production, cost, failures in the field.',
    details: `<ul>
        <li>A bug is multiplied by the number of devices sold. One cent of BOM is multiplied by a million products.</li>
        <li>Understand the factory process: flashing firmware, end-of-line tests, provisioning keys/serial numbers.</li>
        <li>Design to be fixable remotely: logs, telemetry, OTA.</li>
        <li>I worked on firmware for mass-produced LG washing machines & dryers — every change went through strict QA/QC.</li>
      </ul>`,
  },
  requirements: {
    label: 'Requirements analysis',
    summary: 'Ask the right questions before coding.',
    details: `<ul>
        <li>Non-functional requirements matter just as much: boot time, power consumption, operating temperature, lifetime.</li>
        <li>Write down assumptions and edge cases (power loss, network loss, user mistakes).</li>
        <li>Build a proof of concept early for the riskiest part.</li>
      </ul>`,
  },
  'code-review': {
    label: 'Code review & mentoring',
    summary: "Raising the whole team's quality.",
    details: `<ul>
        <li>Reviews focus on correctness, error handling, concurrency and resources — formatters handle the rest.</li>
        <li>Explain "why", suggest rather than command.</li>
        <li>Pair debugging with newcomers is the fastest way to pass on experience.</li>
      </ul>`,
  },
  pm: {
    label: 'Project management',
    summary: 'PM & Lead Dev, a team of 11.',
    details: `<ul>
        <li>Milestones follow the hardware: samples → pilot → mass production.</li>
        <li>Risk usually lies in integration (a new SoC, a 4G module) — do it early.</li>
        <li>Being both PM and lead dev: reserve fixed time for reviews and unblocking the team.</li>
        <li>Led Home Controller Premium: integrating Samsung Artik + SIMCOM 4G, moving to microservices.</li>
      </ul>`,
  },
  agile: {
    label: 'Agile & Waterfall',
    summary: 'Sprints for software, fixed milestones for hardware.',
    details: `<ul>
        <li>Hardware and certification follow fixed milestones; software follows sprints — the two must be combined.</li>
        <li>The Definition of Done includes self-testing on real devices.</li>
        <li>Jira tracks issues from QA/QC until they are closed.</li>
      </ul>`,
  },
  global: {
    label: 'Working internationally',
    summary: 'On site in Seoul & Changwon, English.',
    details: `<ul>
        <li>Write it down: a summary of decisions after every meeting, questions with logs/screenshots.</li>
        <li>Diagrams instead of long paragraphs.</li>
        <li>Meeting in person on site makes integration much faster than email.</li>
        <li>English (TOEIC 850) is the common language.</li>
      </ul>`,
  },
  learning: {
    label: 'Continuous learning',
    summary: 'Learning resources I trust.',
    details: `<ul>
        <li>Books: <em>Making Embedded Systems</em> (Elecia White), <em>Linux Device Drivers</em>, <em>Mastering Embedded Linux Programming</em>, <em>The Definitive Guide to ARM Cortex-M</em>.</li>
        <li>Reading source code: the Linux kernel, Zephyr — learning how great engineers organise code.</li>
        <li>Practising algorithms on LeetCode to keep problem-solving sharp.</li>
        <li>Writing this blog: explaining things to others is the deepest way to learn.</li>
      </ul>`,
  },
};

export default en;
