---
title: 'RTSP + GStreamer cho AI camera hub: giảm độ trễ và giảm báo động giả'
description: 'Kinh nghiệm xây pipeline nhận luồng camera Hikvision/Dahua, chạy nhận diện người/thú cưng trên NanoPi R6S và Jetson Nano.'
date: 2026-03-08
tags: ['multimedia', 'gstreamer', 'ai', 'iot']
---

AI Camera Hub là sản phẩm kết hợp camera an ninh với hệ thống smart home: khi phát hiện người lạ, hub có thể bật đèn, hú còi và gửi thông báo. Mình làm phần lõi: port Linux lên NanoPi R6S và Jetson Nano, xây pipeline video và tích hợp kết quả AI với automation.

Hai bài toán chính là **độ trễ** và **báo động giả**.

## Pipeline cơ bản

Camera IP (Hikvision, Dahua) đều hỗ trợ RTSP. Một pipeline GStreamer tối thiểu để nhận và decode:

```bash
gst-launch-1.0 rtspsrc location="rtsp://user:pass@cam/stream2" latency=200 protocols=tcp ! \
  rtph264depay ! h264parse ! avdec_h264 ! videoconvert ! \
  queue leaky=downstream max-size-buffers=2 ! appsink
```

Vài lựa chọn đáng chú ý:

- **`stream2` (sub stream)**: độ phân giải thấp hơn, đủ cho AI, tiết kiệm rất nhiều CPU. Main stream chỉ dùng khi cần ghi hình.
- **`protocols=tcp`**: trong mạng gia đình nhiều nhiễu, RTP qua TCP ổn định hơn UDP dù độ trễ cao hơn một chút.
- **Decoder phần cứng**: trên bo mạch thực tế, thay `avdec_h264` bằng decoder phần cứng của SoC để giảm tải CPU đáng kể.

## Đừng để frame cũ xếp hàng

Lỗi phổ biến nhất: model AI xử lý chậm hơn tốc độ camera, frame dồn lại trong buffer, và hệ thống phát hiện người **vài giây sau** khi họ đã đi qua.

Giải pháp là chủ động bỏ frame:

```text
queue leaky=downstream max-size-buffers=2
appsink drop=true max-buffers=1
```

Với camera an ninh, frame mới nhất luôn quan trọng hơn việc xử lý đủ mọi frame.

## Giảm báo động giả

Model nhận diện tốt mới là một nửa câu chuyện. Nửa còn lại là logic xung quanh nó. Những kỹ thuật đã giúp bọn mình đưa độ chính xác nhận diện người & thú cưng lên khoảng 97%:

1. **Vùng quan tâm (ROI)**: bỏ qua vùng cây lay, đường phố bên ngoài cổng.
2. **Xác nhận qua nhiều frame**: chỉ báo động khi đối tượng xuất hiện trong N frame liên tiếp, không phải một frame đơn lẻ.
3. **Ngưỡng confidence theo loại**: người và thú cưng có ngưỡng khác nhau.
4. **Motion detection làm cổng vào**: phép so sánh frame bằng OpenCV rất rẻ — chỉ chạy model khi có chuyển động, vừa tiết kiệm tài nguyên vừa giảm kích hoạt nhầm.
5. **Tiền xử lý giống lúc train**: kích thước, thứ tự màu (BGR/RGB), chuẩn hóa. Sai một bước là độ chính xác giảm rõ rệt mà không có lỗi nào được báo.

## Kết nối với smart home

Kết quả nhận diện được đưa vào automation engine như một sự kiện bình thường:

```json
{ "type": "ai.detection", "camera": "cam-01", "class": "person", "score": 0.93 }
```

Từ đó người dùng tự tạo rule: *"Nếu phát hiện người ở camera cổng sau 22h → bật đèn sân + gửi thông báo"*. Thiết kế dạng sự kiện giúp phần AI và phần smart home phát triển độc lập.

## Những thứ khác cần lo

- **Reconnect**: camera reboot, đổi IP, mất mạng — pipeline phải tự dựng lại.
- **Nhiều camera**: giới hạn số luồng chạy AI đồng thời theo khả năng phần cứng.
- **Lưu trữ**: ghi clip sự kiện thay vì ghi liên tục, để bảo vệ eMMC (xem thêm bài về lỗi eMMC).

Làm multimedia trên thiết bị edge là bài toán cân bằng liên tục giữa chất lượng, độ trễ và tài nguyên — và gần như luôn phải đo trên phần cứng thật trước khi kết luận.
