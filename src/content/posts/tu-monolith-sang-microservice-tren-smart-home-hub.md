---
title: 'Từ monolith sang microservice trên một smart home hub'
description: 'Bài học từ dự án Home Controller Premium: vì sao chia nhỏ, chia thế nào, và cái giá phải trả trên thiết bị nhúng.'
date: 2026-06-15
tags: ['architecture', 'microservices', 'iot']
---

Ở dự án **Home Controller Premium**, mình vừa là project manager vừa là lead developer cho team 11 người. Một trong những quyết định lớn nhất là chuyển phần mềm của hub từ một tiến trình monolith sang kiến trúc microservice, đồng thời đổi sang phần cứng mới (module Samsung Artik trên ARM, kết nối 4G qua SIMCOM).

Hub này quản lý hàng trăm thiết bị và khoảng 2000 endpoint, nên mọi quyết định kiến trúc đều ảnh hưởng trực tiếp tới độ ổn định.

## Vì sao không giữ monolith?

Monolith không xấu. Nhưng với hub của bọn mình, nó có vài vấn đề:

- **Một lỗi kéo sập tất cả**: bug trong phần xử lý Z-Wave làm treo luôn cả automation và kết nối cloud.
- **Khó làm song song**: nhiều người cùng sửa một codebase lớn, conflict liên tục.
- **OTA nặng**: sửa một dòng cũng phải cập nhật toàn bộ.

```mermaid
flowchart TD
  subgraph MONO["Monolith: một tiến trình"]
    Z["Zigbee"] --- AU["Automation"] --- CL["Cloud"] --- OT["OTA"]
  end
  BUG["Lỗi trong một module"] --> MONO
  MONO --> DOWN["Cả hub ngừng hoạt động"]
```


## Chia service theo trách nhiệm

Bọn mình chia theo ranh giới tự nhiên của hệ thống:

```mermaid
flowchart TD
  Z["zigbee-svc"] --> BUS(("message bus nội bộ"))
  ZW["zwave-svc"] --> BUS
  BLE["ble-svc"] --> BUS
  BUS --> AE["automation engine"]
  BUS --> DR["device registry"]
  BUS --> CB["cloud-bridge"]
  BUS --> OTA["ota-agent"]
  BUS --> NET["network (eth / wifi / 4G)"]
```

Các service radio (hàng trên) nói chuyện với phần cứng; các service còn lại chỉ giao tiếp qua bus.

Nguyên tắc: **mỗi service sở hữu dữ liệu của nó**. Service khác muốn biết trạng thái thiết bị thì hỏi qua message, không đọc thẳng database của nhau.

## Những thứ phải làm thêm

Microservice không miễn phí, đặc biệt trên thiết bị có RAM hạn chế:

1. **Giao tiếp có version.** Mỗi message có trường version. Service mới phải hiểu được message cũ, để có thể cập nhật từng service một.
2. **Giám sát tiến trình.** Dùng systemd để tự khởi động lại service bị crash, kèm giới hạn số lần restart để không lặp vô hạn.
3. **Giới hạn tài nguyên.** Đặt giới hạn bộ nhớ cho từng service; một service rò rỉ bộ nhớ không được phép làm hết RAM của cả hub.
4. **Log có correlation id.** Một lệnh "bật đèn" đi qua 3-4 service — cần id chung để lần theo trong log.

```ini
# ví dụ unit systemd cho một service
[Service]
ExecStart=/usr/bin/zigbee-svc
Restart=on-failure
RestartSec=2
MemoryMax=64M
```

## Kết quả và cái giá

Điều được:

- Một service lỗi không còn làm chết cả hub; nó tự khởi động lại trong vài giây.
- Các nhóm nhỏ trong team làm độc lập trên từng service.
- Bản vá nhỏ có thể chỉ cập nhật đúng service liên quan.

Cái giá:

- Tốn RAM và CPU hơn so với một tiến trình duy nhất.
- Debug luồng xuyên nhiều service khó hơn nếu không có log tốt.
- Phải kỷ luật về interface giữa các service.

## Lời khuyên

Nếu bạn đang cân nhắc điều tương tự cho thiết bị nhúng: **hãy chia theo ranh giới lỗi** (cái gì hỏng thì không được kéo theo cái khác), không phải theo số lượng. Ba đến tám service rõ ràng tốt hơn rất nhiều so với ba mươi service nhỏ đến mức chẳng ai nhớ chúng làm gì.
