---
title: 'MQTT trên thiết bị nhúng: QoS, retained, Last Will và kết nối lại đúng cách'
description: 'Những quyết định thiết kế quan trọng khi đưa hàng nghìn thiết bị lên MQTT broker: chọn QoS, thiết kế topic, xử lý offline và tránh "thundering herd".'
date: 2026-01-18
tags: ['iot', 'architecture']
---

MQTT gần như là lựa chọn mặc định để thiết bị IoT nói chuyện với cloud: nhẹ, pub/sub, chạy trên TCP/TLS. Cài một client và publish được tin nhắn đầu tiên chỉ mất vài phút. Làm cho hàng nghìn thiết bị kết nối ổn định trong nhiều năm thì cần nhiều hơn thế.

## QoS: chọn theo ý nghĩa của tin nhắn

| QoS | Đảm bảo | Dùng cho |
|---|---|---|
| 0 | Gửi tối đa một lần, có thể mất | Telemetry dày đặc, mất một mẫu không sao |
| 1 | Ít nhất một lần, **có thể trùng** | Sự kiện, lệnh điều khiển — lựa chọn mặc định |
| 2 | Đúng một lần | Hiếm khi đáng chi phí trên thiết bị nhúng |

Với QoS 1, bên nhận **phải idempotent**: mỗi tin có ID hoặc timestamp, xử lý trùng không gây tác dụng phụ (bật đèn hai lần vẫn là bật).

Lưu ý: QoS chỉ có hiệu lực giữa client và broker. QoS 1 từ thiết bị lên broker không đảm bảo ứng dụng phía sau đã xử lý — cần ACK ở tầng ứng dụng nếu lệnh quan trọng.

```mermaid
sequenceDiagram
  participant D as Thiết bị
  participant B as Broker
  Note over D,B: QoS 0: gửi một lần, không xác nhận
  D->>B: PUBLISH
  Note over D,B: QoS 1: ít nhất một lần (có thể trùng)
  D->>B: PUBLISH (id=7)
  B-->>D: PUBACK (id=7)
  Note over D,B: QoS 2: đúng một lần (4 bước)
  D->>B: PUBLISH (id=8)
  B-->>D: PUBREC
  D->>B: PUBREL
  B-->>D: PUBCOMP
```


## Thiết kế topic

```text
home/{hubId}/state                 # trạng thái hub (retained)
home/{hubId}/device/{devId}/state  # trạng thái thiết bị (retained)
home/{hubId}/device/{devId}/event  # sự kiện (không retained)
home/{hubId}/cmd                   # lệnh từ cloud xuống
home/{hubId}/cmd/resp              # phản hồi lệnh
```

Nguyên tắc:

- Phân cấp từ rộng đến hẹp; ID thiết bị nằm trong topic để broker phân quyền (ACL) theo prefix.
- Mỗi thiết bị **chỉ được publish/subscribe trong nhánh của nó** — cấu hình ACL trên broker. Thiết bị bị chiếm quyền không đọc được dữ liệu nhà khác.
- Tránh subscribe wildcard quá rộng (`#`) trên thiết bị.
- Đưa version vào payload (`"v": 2`) để thay đổi định dạng mà không vỡ thiết bị cũ.

## Retained message: trạng thái mới nhất

Publish với cờ retain, broker giữ **tin cuối cùng** của topic đó và gửi ngay cho bất kỳ ai subscribe sau. Hoàn hảo cho trạng thái ("đèn đang bật"), không phù hợp cho sự kiện ("chuông cửa vừa bấm") — client mới subscribe sẽ nhận một sự kiện cũ như thể nó vừa xảy ra.

## Last Will và trạng thái online

Khi kết nối, client đăng ký một **Last Will**: broker sẽ tự publish tin đó nếu client mất kết nối không báo trước.

```text
CONNECT
  will topic:   home/hub123/state
  will payload: {"online": false}
  will retain:  true

sau khi kết nối thành công:
PUBLISH home/hub123/state {"online": true}  (retain)
```

Kết hợp với **keepalive** (ví dụ 60 s): broker phát hiện thiết bị chết sau khoảng 1.5 lần keepalive và phát Last Will. Ứng dụng di động luôn biết hub online hay không, kể cả khi hub mất điện đột ngột.

## Kết nối lại: backoff + jitter

Kịch bản thực tế: broker khởi động lại, hoặc một ISP rớt mạng rồi có lại. Hàng nghìn thiết bị phát hiện mất kết nối **cùng lúc** và thử kết nối lại **cùng lúc** — TLS handshake dồn dập làm broker quá tải và sập lần nữa. Đây là *thundering herd*.

```c
uint32_t delay = 1000;                         /* ms */
for (;;) {
    if (mqtt_connect() == OK) break;
    uint32_t jitter = random_u32() % delay;    /* ngẫu nhiên hoá */
    sleep_ms(delay + jitter);
    delay = MIN(delay * 2, 5 * 60 * 1000);     /* tối đa 5 phút */
}
```

- **Exponential backoff** giảm áp lực theo thời gian.
- **Jitter** phân tán các thiết bị ra, không ai thử đúng cùng thời điểm.
- Reset `delay` khi kết nối thành công và giữ được một khoảng thời gian.

```mermaid
xychart-beta
  title "Thời gian chờ trước lần kết nối lại thứ n (giây)"
  x-axis ["1", "2", "3", "4", "5", "6", "7"]
  y-axis "giây" 0 --> 70
  bar [1, 2, 4, 8, 16, 32, 60]
  line [1.3, 2.6, 4.4, 9.5, 18.2, 35.1, 63.0]
```


## Khi mất kết nối: hàng đợi offline

- Sự kiện quan trọng được giữ trong hàng đợi có **giới hạn kích thước** (RAM hoặc flash — cẩn thận với [tuổi thọ eMMC](/posts/emmc-tu-ben-trong/)).
- Khi hàng đợi đầy: bỏ telemetry cũ trước, giữ sự kiện quan trọng.
- Khi có kết nối lại: gửi dần, không xả toàn bộ một lúc.
- Automation cục bộ **không được phụ thuộc vào MQTT** — mất internet thì đèn vẫn phải bật theo cảm biến.

## Bảo mật

- Luôn dùng **TLS** (cổng 8883) và **xác minh chứng chỉ server**.
- Mỗi thiết bị một credential riêng — lý tưởng là client certificate (mutual TLS) với private key trong secure element.
- Thiết bị cần thời gian đúng để kiểm tra hạn chứng chỉ: xử lý trường hợp RTC chưa đồng bộ NTP sau khi mất điện lâu.

## Chọn client

- Linux: Eclipse Paho C/C++, libmosquitto.
- MCU: Zephyr MQTT, coreMQTT (FreeRTOS), ESP-MQTT.
- Kiểm tra client có hỗ trợ **MQTT 5** không: reason code, message expiry, session expiry, user properties — hữu ích cho hệ thống lớn.

## Kết

MQTT đơn giản ở mức giao thức, nhưng độ tin cậy của cả hệ thống nằm ở những quyết định xung quanh nó: QoS cho từng loại tin, topic và ACL, Last Will, và cách hàng nghìn thiết bị cư xử khi mạng gặp sự cố.
