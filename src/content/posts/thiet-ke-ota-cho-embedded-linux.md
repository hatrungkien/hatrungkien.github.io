---
title: 'Thiết kế hệ thống OTA cho thiết bị Embedded Linux: những điều mình ước đã biết sớm hơn'
description: 'A/B partition, ký firmware, rollback, staged rollout — các nguyên tắc giúp cập nhật hàng nghìn thiết bị ngoài thực tế mà không biến chúng thành "cục gạch".'
date: 2026-10-12
tags: ['ota', 'embedded-linux', 'architecture']
---

Khi làm hệ thống OTA cho smart home hub ở Lumi, mình nhận ra một điều: **OTA không phải là tính năng "tải file rồi ghi đè"**. Nó là con đường duy nhất để sửa lỗi cho thiết bị đã nằm trong nhà khách hàng. Nếu chính con đường đó hỏng, mọi lỗi khác trở thành vĩnh viễn.

Bài này tổng hợp những nguyên tắc mình rút ra.

## 1. Giả định rằng mất điện sẽ xảy ra ở bước tệ nhất

Người dùng rút điện, cầu dao nhảy, mạng 4G rớt giữa chừng — tất cả đều sẽ xảy ra, và luôn vào lúc bạn không muốn. Vì vậy thiết kế phải trả lời được câu hỏi: *"Nếu mất điện ngay tại dòng này, thiết bị có boot lại được không?"*

Cách phổ biến và an toàn nhất là **A/B partition**:

```text
+--------+-----------+-----------+--------+
| boot   | rootfs A  | rootfs B  | data   |
+--------+-----------+-----------+--------+
            ^ đang chạy   ^ ghi bản mới vào đây
```

1. Thiết bị đang chạy trên slot A.
2. Bản mới được ghi vào slot B (slot không dùng), A vẫn nguyên vẹn.
3. Sau khi kiểm tra xong, bootloader được đánh dấu "lần boot tới thử B".
4. Nếu B boot thất bại vài lần liên tiếp → bootloader tự quay về A.

Nhờ vậy, mất điện ở bất kỳ bước nào cũng chỉ dẫn tới hai kết quả: chạy bản cũ, hoặc chạy bản mới. Không có trạng thái "nửa cũ nửa mới".

```mermaid
flowchart LR
  subgraph Disk["eMMC"]
    A["Slot A: rootfs đang chạy"]
    B["Slot B: ghi bản mới"]
    D["Data: dữ liệu người dùng"]
  end
  DL["Tải + xác minh chữ ký"] --> B
  B --> SW["Đổi slot boot sang B"]
  SW --> TRY["Boot thử B"]
  TRY -->|"khoẻ"| OK["Commit B"]
  TRY -->|"lỗi / hết số lần thử"| RB["Quay về A"]
```


## 2. Chỉ "commit" bản mới khi hệ thống thực sự khỏe

Boot được kernel chưa có nghĩa là bản cập nhật thành công. Mình dùng một bước **health check** sau khi boot:

- Các service quan trọng (radio Zigbee/Z-Wave, automation, kết nối cloud) đều đã lên.
- Kết nối được với server.
- Không có service nào bị restart liên tục.

Chỉ khi tất cả đạt, agent mới đánh dấu slot mới là "tốt". Nếu không, thiết bị tự reboot về bản cũ và báo lỗi về server. Đây là chốt chặn đã cứu mình khỏi khá nhiều đêm mất ngủ.

```mermaid
stateDiagram-v2
  [*] --> Downloading
  Downloading --> Verifying: tải xong
  Verifying --> Installing: chữ ký hợp lệ
  Verifying --> Failed: chữ ký sai
  Installing --> Rebooting: ghi slot B xong
  Rebooting --> Trial: boot B, bootcount++
  Trial --> Committed: health check OK
  Trial --> RolledBack: bootcount vượt giới hạn
  Committed --> [*]
  RolledBack --> [*]
  Failed --> [*]
```


## 3. Ký firmware — không có ngoại lệ

Thiết bị kết nối internet mà chấp nhận firmware không được ký thì ai cũng có thể cài phần mềm lên nó. Quy trình tối thiểu:

- Server build ký gói cập nhật bằng private key (giữ ngoài máy dev).
- Thiết bị chứa public key trong phân vùng read-only.
- Kiểm tra **chữ ký** trước, kiểm tra **checksum** của từng phần sau, rồi mới ghi.

## 4. Tải về phải resume được

Với thiết bị dùng 4G hoặc WiFi yếu, tải lại từ đầu mỗi lần rớt mạng là cách nhanh nhất để không bao giờ cập nhật xong. Dùng HTTP Range request, lưu offset đã tải, và kiểm tra hash từng chunk.

## 5. Staged rollout: đừng cập nhật tất cả cùng lúc

Dù test kỹ đến đâu, thiết bị ngoài thực tế luôn có những cấu hình bạn chưa gặp. Mình áp dụng rollout theo nhóm:

| Giai đoạn | Tỉ lệ thiết bị | Điều kiện để đi tiếp |
|-----------|----------------|----------------------|
| Nội bộ    | máy của team   | chạy ổn vài ngày     |
| Canary    | ~1%            | không tăng crash/rollback |
| Mở rộng   | ~10%           | số liệu vẫn ổn       |
| Toàn bộ   | 100%           | —                    |

Kèm theo đó là nút **dừng rollout** trên server — dùng khi số rollback tăng bất thường.

```mermaid
xychart-beta
  title "Tỉ lệ thiết bị nhận bản mới theo ngày (%)"
  x-axis ["Ngày 1", "Ngày 2", "Ngày 4", "Ngày 7", "Ngày 10", "Ngày 14"]
  y-axis "%" 0 --> 100
  line [1, 1, 10, 25, 50, 100]
```


## 6. Dữ liệu người dùng là thứ không được mất

Rootfs có thể thay thế, nhưng cấu hình thiết bị, rule automation, lịch hẹn giờ thì không. Hãy tách chúng ra phân vùng `data` riêng, và mỗi bản firmware mới phải mang theo **migration schema** cho database, chạy được nhiều lần mà không hỏng (idempotent).

## Tổng kết

Checklist ngắn mà mình dùng mỗi khi review thiết kế OTA:

- [ ] Mất điện ở bất kỳ bước nào → vẫn boot được.
- [ ] Có rollback tự động khi bản mới không khỏe.
- [ ] Firmware được ký và kiểm tra trước khi ghi.
- [ ] Tải về resume được.
- [ ] Rollout theo giai đoạn, có nút dừng.
- [ ] Dữ liệu người dùng tách riêng và có migration.

Khi các ô trên đều được đánh dấu, OTA trở thành công cụ giúp team ra tính năng nhanh hơn — thay vì là thứ ai cũng sợ bấm nút.
