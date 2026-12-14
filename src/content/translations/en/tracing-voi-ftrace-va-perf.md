---
title: 'Tracing on Embedded Linux with ftrace and perf: who eats the CPU, who causes latency'
description: 'When top cannot answer the question: perf to find hot functions, ftrace to measure interrupt and scheduling latency, trace-cmd and flame graphs to see the whole picture.'
---

"The device sometimes responds 300 ms late" is the kind of bug `top` cannot help with: average CPU is only 20% and no process stands out. To know exactly what happens during those 300 ms you need **tracing**: recording events over time with microsecond resolution.

## Pick the tool by the question

```mermaid
flowchart TD
  Q{"Your question"}
  Q --> A["Which function keeps the CPU busy?"] --> PERF["perf record / perf top → flame graph"]
  Q --> B["Why does a task wait so long before it runs?"] --> SCHED["ftrace: sched_switch, sched_wakeup"]
  Q --> C["How long do interrupts or IRQ-off regions last?"] --> IRQ["ftrace: irqsoff, preemptoff tracers"]
  Q --> D["Which kernel functions are called, and how long do they take?"] --> FG["ftrace: function_graph"]
  Q --> E["Where is I/O slow?"] --> BLK["ftrace/perf: block events, iostat"]
```

## perf: finding hot functions

```bash
perf record -F 999 -g -p $(pidof hub-agent) -- sleep 30
perf report --stdio --sort symbol | head -30
```

For a visual view, turn it into a **flame graph**: each box is a function, its width proportional to CPU time, stacked by call stack.

```bash
perf script | stackcollapse-perf.pl | flamegraph.pl > cpu.svg
```

Notes for embedded devices:

- Build with `-fno-omit-frame-pointer` or use `--call-graph dwarf` to get correct call stacks.
- Keep symbols on the analysis machine (not needed on the device): `perf report --symfs=<sysroot with symbols>`.
- The kernel needs `CONFIG_PERF_EVENTS`; some SoCs need the PMU enabled in the device tree.

## ftrace: the kernel tells its own story

ftrace is built into the kernel and controlled through `tracefs`:

```bash
cd /sys/kernel/tracing
echo 0 > tracing_on
echo > trace
echo 1 > events/sched/sched_switch/enable
echo 1 > events/sched/sched_wakeup/enable
echo 1 > events/irq/enable
echo 1 > tracing_on; sleep 5; echo 0 > tracing_on
cat trace > /data/trace.txt
```

`trace-cmd record -e sched -e irq -- sleep 5` does the same more neatly, and **KernelShark** or **Perfetto** show the result as a timeline.

## Reading a latency timeline

```mermaid
sequenceDiagram
  participant HW as Hardware
  participant IRQ as IRQ handler
  participant K as Scheduler
  participant T as Processing task (high prio)
  participant L as Log task (holding the CPU)
  HW->>IRQ: t=0 µs: GPIO interrupt
  IRQ->>K: t=12 µs: wake_up(T)
  Note over K,L: L is inside a preempt_disable region (writing flash)
  K-->>T: t=280 ms: sched_switch → T
  T->>T: Done at t=281 ms
```

A trace like this answers the question at once: the interrupt arrives fast, the task is woken fast, but it **is not scheduled** for 280 ms because a piece of code cannot be preempted. Only then can you find the real culprit.

## Measuring worst-case latency

- **`irqsoff` / `preemptoff` tracers**: record the longest interrupts-off/preemption-off region with its call stack.
- **`cyclictest`** (from rt-tests): measures real scheduling latency under load; run it for hours to see the maximum — a more important number than the average.
- A **PREEMPT_RT** kernel significantly reduces worst-case latency if the product has soft real-time requirements.

## Tracing in your own application

- Add **user-space tracepoints** (USDT, or write to `trace_marker`) at the start and end of important operations so they appear on the same timeline as kernel events.
- Attach an ID to each request to follow it across several services.

```c
int fd = open("/sys/kernel/tracing/trace_marker", O_WRONLY);
dprintf(fd, "rule_eval start id=%u\n", rule_id);
```

## The cost of tracing

Tracing is not free: the function tracer can slow the system down considerably. Enable **as few events as necessary**, use a ring buffer (`buffer_size_kb`), and on production devices only turn it on while investigating.

## Wrapping up

`top` tells you "how much"; tracing tells you "when, where and why". Knowing perf and ftrace turns "occasional" performance bugs into a concrete timeline where the cause usually becomes obvious.
