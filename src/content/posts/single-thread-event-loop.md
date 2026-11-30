---
title: 'Single thread và event loop: khi một luồng là đủ — và tốt hơn'
description: 'Vì sao nhiều daemon nhúng ổn định nhất lại chỉ có một thread, cách tổ chức code non-blocking bằng epoll và state machine.'
date: 2026-10-26
tags: ['architecture', 'embedded-linux', 'c-cpp']
---

Khi một service cần làm nhiều việc cùng lúc — đọc UART từ radio Zigbee, giữ kết nối MQTT, chạy timer cho automation, nhận lệnh qua Unix socket — phản xạ đầu tiên thường là "mỗi việc một thread". Sau vài năm debug race condition, deadlock và crash chỉ xảy ra một lần mỗi tuần, mình có xu hướng ngược lại: **bắt đầu bằng một thread, và chỉ thêm thread khi đo được là cần**.

## Vấn đề của nhiều thread

- Mọi dữ liệu chia sẻ đều cần đồng bộ. Quên một chỗ là data race — trong C/C++ đó là undefined behavior.
- Lấy nhiều mutex theo thứ tự khác nhau → deadlock.
- Lỗi phụ thuộc timing: không tái hiện được trong debugger, chỉ xảy ra ngoài thực tế.
- Mỗi thread tốn stack (thường 8 MB virtual trên Linux, vài KB thật trên MCU).

## Event loop: một thread, nhiều nguồn sự kiện

Ý tưởng: một vòng lặp duy nhất **chờ** trên nhiều nguồn sự kiện, và khi có sự kiện thì gọi handler tương ứng. Trên Linux, công cụ là `epoll`:

```c
int ep = epoll_create1(EPOLL_CLOEXEC);
add_fd(ep, uart_fd, on_uart);
add_fd(ep, mqtt_fd, on_mqtt);
add_fd(ep, timer_fd, on_timer);     // timerfd_create()
add_fd(ep, signal_fd, on_signal);   // signalfd() cho SIGTERM

for (;;) {
    struct epoll_event ev[16];
    int n = epoll_wait(ep, ev, 16, -1);
    for (int i = 0; i < n; i++) {
        struct handler *h = ev[i].data.ptr;
        h->fn(h, ev[i].events);
    }
}
```

Mọi thứ đều là file descriptor: timer (`timerfd`), signal (`signalfd`), sự kiện giữa thread (`eventfd`). Thư viện như libuv, libevent, sd-event, Boost.Asio hay GLib main loop đều xây trên cùng ý tưởng.

```mermaid
flowchart TD
  subgraph Sources["Nguồn sự kiện (file descriptor)"]
    S1["Socket MQTT"]
    S2["UART radio Zigbee"]
    S3["timerfd"]
    S4["signalfd"]
    S5["eventfd từ thread worker"]
  end
  Sources --> EP{{"epoll_wait()"}}
  EP --> H["Gọi handler tương ứng"]
  H --> EP
```


## Quy tắc duy nhất: không được block

Một handler chạy lâu sẽ làm trễ **mọi** sự kiện khác. Vì vậy:

- Mọi fd ở chế độ `O_NONBLOCK`.
- Đọc được bao nhiêu xử lý bấy nhiêu; dữ liệu chưa đủ một gói thì giữ trong buffer, chờ lần sau.
- Không `sleep()`. Cần chờ thì tạo timer.
- Việc tốn CPU thật sự (nén, crypto lớn, xử lý ảnh) đẩy sang **worker thread**, kết quả trả về qua `eventfd` hoặc pipe.

```mermaid
sequenceDiagram
  participant L as Event loop
  participant W as Worker thread
  L->>W: Giao việc chậm (nén log, tính hash file)
  L->>L: Tiếp tục xử lý sự kiện khác
  W->>W: Làm việc chậm
  W->>L: eventfd: xong rồi
  L->>L: Handler nhận kết quả
```


## State machine thay cho code tuần tự

Code tuần tự kiểu "gửi lệnh → chờ phản hồi → gửi lệnh tiếp" không viết được trong event loop. Thay vào đó, trạng thái được lưu tường minh:

```c
enum join_state { IDLE, WAIT_ANNOUNCE, WAIT_DESCRIPTOR, CONFIGURING, DONE };

void on_zigbee_frame(struct dev *d, const frame_t *f) {
    switch (d->state) {
    case WAIT_ANNOUNCE:
        if (f->type == DEVICE_ANNOUNCE) { request_descriptor(d); d->state = WAIT_DESCRIPTOR; arm_timeout(d, 5000); }
        break;
    case WAIT_DESCRIPTOR:
        if (f->type == SIMPLE_DESC_RSP) { configure_reporting(d); d->state = CONFIGURING; }
        break;
    /* ... */
    }
}
```

Lợi ích phụ rất lớn: log mọi lần chuyển trạng thái, và khi thiết bị ngoài thực tế "kẹt", bạn biết nó kẹt ở bước nào.

## Trên MCU: superloop là event loop đơn giản nhất

```c
for (;;) {
    if (flags & EV_UART_RX) { flags &= ~EV_UART_RX; protocol_process(); }
    if (flags & EV_TICK)    { flags &= ~EV_TICK;    app_tick(); }
    wdt_kick();
    __WFI();
}
```

ISR chỉ đặt cờ hoặc đẩy dữ liệu vào ring buffer. Mọi logic chạy ở main loop — không cần mutex cho dữ liệu chỉ main loop chạm vào. (Lưu ý: xoá cờ chung với ISR phải atomic hoặc trong critical section.)

## Khi nào thật sự cần thêm thread?

- Việc tính toán nặng làm event loop trễ quá mức chấp nhận được (đo bằng thời gian mỗi vòng lặp).
- Thư viện bên thứ ba chỉ có API blocking.
- Cần tận dụng nhiều core cho throughput.

Ngay cả khi đó, giữ nguyên tắc: **thread giao tiếp bằng message, không bằng biến chung**. Mỗi thread sở hữu dữ liệu của mình.

## Kết

Đơn giản không có nghĩa là sơ sài. Một event loop được thiết kế cẩn thận loại bỏ nguyên một lớp bug (race, deadlock), dễ debug, dễ đọc log, và đủ nhanh cho phần lớn daemon trên thiết bị nhúng. Đó là lý do nhiều phần mềm hệ thống nổi tiếng — từ nginx đến Redis — chọn mô hình này.
