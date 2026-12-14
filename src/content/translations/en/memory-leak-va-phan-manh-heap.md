---
title: 'Memory leaks and heap fragmentation: killers of long-running devices'
description: 'Why a device runs fine for a week and then hangs, the difference between leaks and fragmentation, tools to find leaks on Linux and MCUs, and safe allocation patterns for firmware.'
---

Embedded devices often run continuously for months or years. A bug that leaks 100 bytes an hour never shows up in a two-hour test, but after three weeks in the field the device starts refusing new connections, then hangs. This is how I find and prevent this class of bug.

## How leaks and fragmentation differ

```mermaid
xychart-beta
  title "Free heap over time (KB)"
  x-axis ["Day 1", "Day 3", "Day 7", "Day 14", "Day 21", "Day 28"]
  y-axis "KB" 0 --> 100
  line [92, 85, 71, 50, 28, 6]
  line [92, 90, 91, 89, 90, 90]
```

- A steadily falling line: a **leak** — memory is allocated and never freed.
- An almost flat line where allocations can still fail: **fragmentation** — there is enough free memory in total, but no contiguous block large enough.

```mermaid
flowchart LR
  A["Used 4K"] --- B["Free 1K"] --- C["Used 2K"] --- D["Free 1K"] --- E["Used 3K"] --- F["Free 1K"]
```

In the example above 3 KB is free, yet `malloc(2048)` still fails.

## Measure before guessing

Every long-running firmware should periodically report:

- **Current free heap** and the **lowest value ever reached** (FreeRTOS: `xPortGetFreeHeapSize()`, `xPortGetMinimumEverFreeHeapSize()`).
- **The largest free block** — a direct indicator of fragmentation.
- On Linux: `VmRSS` in `/proc/<pid>/status` and `smaps_rollup`, tracked over time.

Put these numbers into telemetry. A chart like the one above from real devices is worth more than any amount of guessing.

## Finding leaks on Linux

```bash
valgrind --leak-check=full --show-leak-kinds=definite ./hub-agent
# or build with AddressSanitizer (much faster)
gcc -fsanitize=address -fno-omit-frame-pointer -g ...
ASAN_OPTIONS=detect_leaks=1 ./hub-agent
heaptrack ./hub-agent        # allocation charts by call stack
```

Run functional tests repeatedly (connect/disconnect 1000 times, add/remove devices) under ASan on a PC: most leaks show up in error paths — the `if (err) return -1;` branch that forgot a `free`.

## Finding leaks on an MCU

No Valgrind, but there are still ways:

1. **Wrap malloc/free** to record the address, size and caller address (`__builtin_return_address(0)`).
2. Snapshot the list of live blocks at two points in time and compare: which blocks appeared and never went away.
3. Count allocations per "tag" (module) to see which module grows.

```c
void *dbg_malloc(size_t n, const char *tag)
{
    void *p = malloc(n);
    if (p) heap_track_add(p, n, tag, __builtin_return_address(0));
    else   heap_report_failure(n, tag);
    return p;
}
```

## Safe allocation patterns for firmware

```mermaid
flowchart TD
  Q{"Are the size and count of the data known in advance?"}
  Q -- yes --> S["Static allocation / allocate at startup"]
  Q -- no --> R{"Are all objects the same size?"}
  R -- yes --> P["Memory pool / slab (fixed-size blocks)"]
  R -- no --> L{"Is the lifetime tied to one request?"}
  L -- yes --> A["Arena: allocate sequentially, free all at once"]
  L -- no --> H["Regular heap + close monitoring"]
```

- **Allocate everything at startup** for things with a fixed count (buffers, tasks, queues). Many safety standards forbid `malloc` after initialisation.
- **Memory pools** with same-sized blocks never fragment.
- **Arenas** for handling one request: allocate sequentially and free everything at once when done.
- In C++: use **RAII** and smart pointers instead of scattered `new`/`delete`.

## Leak sources few people think of

- **Third-party libraries** whose internal caches grow over time (DNS, TLS sessions, JSON parsers).
- **Timers and callbacks** registered on every connection and never removed on disconnect.
- **File descriptors and sockets**: not RAM, but running out causes the same symptoms.
- **In-RAM log buffers** without a size limit.

## Wrapping up

Leaks and fragmentation do not fail immediately, so they survive every short test. The best defence is **continuous measurement** (free heap, lowest ever, largest block), **long soak tests**, and **deliberate allocation design** from day one.
