---
title: 'RTSP + GStreamer trên thiết bị edge: giảm độ trễ và giữ pipeline luôn sống'
description: 'Kinh nghiệm xây pipeline nhận luồng camera IP Hikvision/Dahua trên NanoPi R6S và Jetson Nano: chọn stream, bỏ frame cũ, decode phần cứng và tự kết nối lại.'
date: 2026-03-08
tags: ['multimedia', 'embedded-linux', 'iot']
---

Ở dự án Camera Hub, mình phụ trách phần nền tảng: port Linux lên NanoPi R6S và Jetson Nano, xây pipeline nhận video từ camera IP (Hikvision, Dahua) và nối sự kiện camera vào hệ thống smart home (bật đèn, hú còi, gửi thông báo).

Hai bài toán chiếm nhiều thời gian nhất là **độ trễ** và **độ bền của pipeline** khi chạy 24/7.

## Pipeline cơ bản

Camera IP gần như đều hỗ trợ RTSP. Một pipeline GStreamer tối thiểu để nhận và decode:

```bash
gst-launch-1.0 rtspsrc location="rtsp://user:pass@cam/stream2" latency=200 protocols=tcp ! \
  rtph264depay ! h264parse ! avdec_h264 ! videoconvert ! \
  queue leaky=downstream max-size-buffers=2 ! appsink
```

Vài lựa chọn đáng chú ý:

- **`stream2` (sub stream)**: độ phân giải thấp hơn, đủ cho xử lý và xem trước, tiết kiệm rất nhiều CPU. Main stream chỉ dùng khi cần ghi hình chất lượng cao.
- **`protocols=tcp`**: trong mạng gia đình nhiều nhiễu, RTP qua TCP ổn định hơn UDP dù độ trễ cao hơn một chút.
- **Decoder phần cứng**: trên bo thật, thay `avdec_h264` bằng decoder phần cứng của SoC (MPP trên Rockchip, NVDEC trên Jetson) để CPU còn chỗ cho việc khác.

```mermaid
flowchart LR
  CAM["Camera IP"] -- "RTSP / RTP" --> SRC["rtspsrc"]
  SRC --> DEP["rtph264depay"] --> PARSE["h264parse"] --> DEC["Decoder (phần cứng nếu có)"]
  DEC --> CONV["videoconvert"] --> Q["queue leaky=downstream"] --> SINK["appsink → ứng dụng C++"]
```


## Đừng để frame cũ xếp hàng

Lỗi phổ biến nhất: khâu xử lý phía sau chậm hơn tốc độ camera, frame dồn lại trong buffer, và sự kiện được phát hiện **vài giây sau** khi nó đã xảy ra. Với camera an ninh, frame mới nhất luôn quan trọng hơn việc xử lý đủ mọi frame, vì vậy hãy chủ động bỏ frame:

```text
queue leaky=downstream max-size-buffers=2
appsink drop=true max-buffers=1 sync=false
```

## Lấy frame vào C++

`appsink` là cầu nối giữa GStreamer và code ứng dụng. Điều quan trọng là **trả buffer càng nhanh càng tốt** — copy dữ liệu cần thiết rồi `unmap`/`unref` ngay, đừng giữ buffer trong khi xử lý lâu.

```cpp
GstSample* s = gst_app_sink_pull_sample(GST_APP_SINK(sink));
GstBuffer* b = gst_sample_get_buffer(s);
GstMapInfo m;
if (gst_buffer_map(b, &m, GST_MAP_READ)) {
  frameQueue.pushLatest(m.data, m.size);   // copy vào buffer của mình
  gst_buffer_unmap(b, &m);
}
gst_sample_unref(s);
```

## Pipeline phải tự sống lại

Chạy thử vài phút thì dễ, chạy vài tháng mới khó. Những tình huống chắc chắn sẽ xảy ra:

- Camera reboot, đổi IP qua DHCP, mất điện.
- Router gia đình rớt mạng vài giây.
- Camera trả stream lỗi khiến decoder báo error.

Cách xử lý mình dùng:

1. Lắng nghe message `ERROR` và `EOS` trên bus của pipeline.
2. Khi có lỗi: dừng pipeline (`GST_STATE_NULL`), chờ theo **exponential backoff**, rồi dựng lại.
3. Có watchdog riêng: nếu quá N giây không nhận được frame nào thì coi như pipeline đã chết, dù không có error.

```mermaid
stateDiagram-v2
  [*] --> Connecting
  Connecting --> Playing: nhận frame đầu tiên
  Connecting --> Backoff: lỗi / timeout
  Playing --> Backoff: EOS, lỗi, không có frame quá 10 s
  Backoff --> Connecting: hết thời gian chờ
```


## Nối vào smart home

Sự kiện từ camera được đưa vào automation engine như mọi sự kiện thiết bị khác:

```json
{ "type": "camera.event", "camera": "cam-01", "event": "motion", "ts": 1767000000 }
```

Người dùng tự tạo rule: *"Có chuyển động ở camera cổng sau 22h → bật đèn sân + gửi thông báo"*. Thiết kế dạng sự kiện giúp phần video và phần smart home phát triển độc lập.

## Đừng quên lưu trữ

Ghi hình liên tục là cách nhanh nhất để làm mòn eMMC. Ghi clip ngắn theo sự kiện, giới hạn dung lượng, và ưu tiên lưu ra thẻ nhớ/ổ ngoài hoặc cloud.

Làm multimedia trên thiết bị edge là bài toán cân bằng liên tục giữa chất lượng, độ trễ và tài nguyên — và gần như luôn phải đo trên phần cứng thật trước khi kết luận.
