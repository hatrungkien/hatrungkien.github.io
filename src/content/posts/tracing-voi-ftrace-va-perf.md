---
title: 'Tracing trên Embedded Linux với ftrace và perf: ai đang ăn CPU, ai gây trễ'
description: 'Khi top không trả lời được câu hỏi: dùng perf để tìm hàm nóng, ftrace để đo độ trễ ngắt và lập lịch, trace-cmd và flame graph để nhìn toàn cảnh.'
date: 2026-05-24
tags: ['embedded-linux', 'debugging', 'kernel']
---

"Thiết bị thỉnh thoảng phản hồi chậm 300 ms" là kiểu lỗi mà `top` không giúp được: CPU trung bình chỉ 20%, không tiến trình nào nổi bật. Để biết chính xác chuyện gì xảy ra trong 300 ms đó, bạn cần **tracing**: ghi lại sự kiện theo thời gian với độ phân giải micro-giây.

## Chọn công cụ theo câu hỏi

```mermaid
flowchart TD
  Q{"Câu hỏi của bạn"}
  Q --> A["CPU bận vì hàm nào?"] --> PERF["perf record / perf top → flame graph"]
  Q --> B["Vì sao task phải chờ lâu mới được chạy?"] --> SCHED["ftrace: sched_switch, sched_wakeup"]
  Q --> C["Ngắt hoặc vùng tắt ngắt kéo dài bao lâu?"] --> IRQ["ftrace: irqsoff, preemptoff tracer"]
  Q --> D["Hàm kernel nào được gọi, mất bao lâu?"] --> FG["ftrace: function_graph"]
  Q --> E["I/O chậm ở đâu?"] --> BLK["ftrace/perf: block events, iostat"]
```

## perf: tìm hàm nóng

```bash
perf record -F 999 -g -p $(pidof hub-agent) -- sleep 30
perf report --stdio --sort symbol | head -30
```

Để nhìn trực quan, chuyển sang **flame graph**: mỗi khối là một hàm, chiều rộng tỉ lệ với thời gian CPU, chồng lên nhau theo call stack.

```bash
perf script | stackcollapse-perf.pl | flamegraph.pl > cpu.svg
```

Lưu ý trên thiết bị nhúng:

- Build với `-fno-omit-frame-pointer` hoặc dùng `--call-graph dwarf` để có call stack đúng.
- Giữ symbol trên máy phân tích (không cần trên thiết bị): `perf report --symfs=<sysroot có symbol>`.
- Kernel cần bật `CONFIG_PERF_EVENTS`; một số SoC cần bật PMU trong device tree.

## ftrace: kernel tự kể chuyện

ftrace có sẵn trong kernel, điều khiển qua `tracefs`:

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

`trace-cmd record -e sched -e irq -- sleep 5` làm cùng việc đó gọn hơn, và **KernelShark** hoặc **Perfetto** hiển thị kết quả dưới dạng timeline.

## Đọc một timeline độ trễ

```mermaid
sequenceDiagram
  participant HW as Phần cứng
  participant IRQ as IRQ handler
  participant K as Scheduler
  participant T as Task xử lý (prio cao)
  participant L as Task log (đang giữ CPU)
  HW->>IRQ: t=0 µs: ngắt GPIO
  IRQ->>K: t=12 µs: wake_up(T)
  Note over K,L: L đang trong vùng preempt_disable (ghi flash)
  K-->>T: t=280 ms: sched_switch → T
  T->>T: Xử lý xong ở t=281 ms
```

Trace kiểu này trả lời ngay: ngắt đến nhanh, task được đánh thức nhanh, nhưng **không được lập lịch** suốt 280 ms vì một đoạn code không thể bị preempt. Từ đó mới tìm được thủ phạm thật.

## Đo độ trễ tối đa

- **`irqsoff` / `preemptoff` tracer**: ghi lại đoạn tắt ngắt/tắt preemption dài nhất kèm call stack.
- **`cyclictest`** (bộ rt-tests): đo độ trễ lập lịch thực tế dưới tải, chạy hàng giờ để thấy giá trị tối đa — con số quan trọng hơn giá trị trung bình.
- Kernel **PREEMPT_RT** giảm đáng kể độ trễ tối đa nếu sản phẩm có yêu cầu thời gian thực mềm.

## Tracing trong ứng dụng của bạn

- Thêm **tracepoint ở user space** (USDT, hoặc ghi vào `trace_marker`) ở đầu và cuối các thao tác quan trọng, để chúng xuất hiện cùng timeline với sự kiện kernel.
- Gắn ID cho mỗi request để theo dõi xuyên qua nhiều service.

```c
int fd = open("/sys/kernel/tracing/trace_marker", O_WRONLY);
dprintf(fd, "rule_eval start id=%u\n", rule_id);
```

## Chi phí của tracing

Tracing không miễn phí: function tracer có thể làm hệ thống chậm đi đáng kể. Bật **ít sự kiện nhất cần thiết**, dùng buffer vòng (`buffer_size_kb`), và trên thiết bị production chỉ bật khi đang điều tra.

## Kết

`top` cho biết "bao nhiêu", tracing cho biết "khi nào, ở đâu, vì sao". Biết dùng perf và ftrace biến những lỗi hiệu năng "thỉnh thoảng" thành một timeline cụ thể, nơi nguyên nhân thường hiện ra rõ ràng.
