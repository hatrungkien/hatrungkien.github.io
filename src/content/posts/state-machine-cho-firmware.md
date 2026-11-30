---
title: 'State machine cho firmware: từ switch-case đến hierarchical state machine'
description: 'Vì sao logic thiết bị nên viết bằng state machine, ba cách cài đặt trong C, xử lý timeout và sự kiện không hợp lệ, và khi nào cần trạng thái lồng nhau.'
date: 2026-01-04
tags: ['architecture', 'c-cpp']
---

Một máy giặt, một cửa cuốn hay một thiết bị kết nối Wi-Fi đều có cùng bản chất: phản ứng với sự kiện, và phản ứng phụ thuộc vào **trạng thái hiện tại**. Viết logic đó bằng hàng chục cờ boolean là con đường ngắn nhất dẫn đến bug "thiết bị làm điều không thể xảy ra". State machine biến các trạng thái thành thứ hiện rõ trong code.

## Ví dụ: quản lý kết nối của một thiết bị IoT

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Connecting: có cấu hình Wi-Fi
  Connecting --> Online: đã kết nối broker
  Connecting --> Backoff: thất bại
  Backoff --> Connecting: hết thời gian chờ
  Online --> Backoff: mất kết nối
  Online --> Updating: nhận lệnh OTA
  Updating --> Online: cập nhật xong / lỗi
  Idle --> Provisioning: nhấn giữ nút 5 s
  Online --> Provisioning: nhấn giữ nút 5 s
  Provisioning --> Connecting: nhận cấu hình mới
```

Chỉ cần nhìn sơ đồ, cả team (kể cả QA và người viết tài liệu) thấy được: khi đang `Updating` thì nhấn giữ nút **không** vào `Provisioning`. Đó là một quyết định thiết kế, không phải tai nạn.

## Cách 1: switch-case lồng nhau

```c
void conn_handle(conn_t *c, event_t ev)
{
    switch (c->state) {
    case ST_IDLE:
        if (ev == EV_HAS_CONFIG) enter(c, ST_CONNECTING);
        break;
    case ST_CONNECTING:
        if (ev == EV_CONNECTED)      enter(c, ST_ONLINE);
        else if (ev == EV_FAILED)    enter(c, ST_BACKOFF);
        break;
    /* ... */
    }
}
```

Đơn giản và dễ đọc khi có dưới 6–7 trạng thái. Hàm `enter()` là nơi duy nhất thay đổi trạng thái, chạy hành động **entry** (bật timer, ghi log) — giúp trace và debug dễ dàng.

## Cách 2: bảng chuyển trạng thái

```c
typedef struct { state_t from; event_t ev; state_t to; void (*action)(conn_t *); } transition_t;

static const transition_t table[] = {
    { ST_IDLE,       EV_HAS_CONFIG, ST_CONNECTING, start_connect },
    { ST_CONNECTING, EV_CONNECTED,  ST_ONLINE,     on_online     },
    { ST_CONNECTING, EV_FAILED,     ST_BACKOFF,    start_backoff },
    { ST_BACKOFF,    EV_TIMEOUT,    ST_CONNECTING, start_connect },
};
```

Dữ liệu tách khỏi logic: có thể sinh bảng từ sơ đồ, kiểm tra tự động "mọi cặp (trạng thái, sự kiện) đều được xử lý", và in ra sơ đồ từ chính bảng này.

## Cách 3: hàm cho mỗi trạng thái

```c
typedef void (*state_fn)(conn_t *, event_t);
static void st_online(conn_t *c, event_t ev)
{
    switch (ev) {
    case EV_DISCONNECTED: transition(c, st_backoff); break;
    case EV_OTA_REQUEST:  transition(c, st_updating); break;
    default: break;
    }
}
```

Linh hoạt nhất, là nền tảng cho **hierarchical state machine** (HSM).

## Khi nào cần trạng thái lồng nhau

Nếu nhiều trạng thái cùng xử lý một sự kiện giống nhau (ví dụ "nhấn giữ nút 5 s → provisioning" ở mọi trạng thái trừ khi đang update), HSM cho phép đặt xử lý đó ở **trạng thái cha**:

```mermaid
stateDiagram-v2
  state Operational {
    [*] --> Connecting
    Connecting --> Online
    Online --> Backoff
    Backoff --> Connecting
  }
  [*] --> Operational
  Operational --> Provisioning: nhấn giữ nút 5 s
  Operational --> Updating: lệnh OTA
  Updating --> Operational
  Provisioning --> Operational
```

Sự kiện không được trạng thái con xử lý sẽ "nổi lên" trạng thái cha. Các framework như QP/C hoặc Zephyr SMF hỗ trợ sẵn mô hình này.

## Quy tắc mình áp dụng

- **Một nơi duy nhất đổi trạng thái**, luôn ghi log `old → new (event)`. Log này là công cụ debug quý giá nhất ngoài hiện trường.
- **Timeout là sự kiện:** timer bắn sự kiện `EV_TIMEOUT` vào state machine, thay vì code chờ trong vòng lặp.
- **Sự kiện không hợp lệ phải được xử lý có chủ đích:** bỏ qua, ghi log, hoặc assert — không để rơi vào hành vi ngẫu nhiên.
- **Không chặn trong handler:** handler chạy nhanh rồi trả về; việc dài thì khởi động và chờ sự kiện hoàn thành.
- **Test bằng chuỗi sự kiện:** state machine thuần logic chạy được trên PC, viết unit test cho từng chuyển trạng thái.

## Kết

State machine không phải là kỹ thuật cao siêu, mà là kỷ luật: buộc bạn liệt kê mọi trạng thái, mọi sự kiện, và quyết định rõ ràng cho từng tổ hợp. Đổi lại, bạn có firmware dễ đọc, dễ test, và những bug "không thể xảy ra" thật sự không xảy ra.
