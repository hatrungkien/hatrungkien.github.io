---
title: 'Zigbee ở quy mô lớn: group, binding, scene và reporting'
description: 'Kinh nghiệm vận hành hub smart home với hàng trăm thiết bị Zigbee: giảm lưu lượng mạng mesh, giữ automation chạy khi hub mất, và cấu hình reporting hợp lý.'
date: 2026-02-08
tags: ['iot', 'architecture']
---

Với vài chục thiết bị, mạng Zigbee gần như "chạy là được". Khi lên tới hàng trăm thiết bị trong một ngôi nhà hoặc toà nhà — như hub mình làm ở Lumi quản lý khoảng 2000 endpoint, 450+ thiết bị — mọi thiết kế lãng phí lưu lượng đều lộ ra: lệnh đến chậm, đèn bật lệch nhau, thiết bị pin rớt khỏi mạng.

Zigbee có sẵn các công cụ để giải quyết, nhưng hub phải dùng chúng đúng cách.

## Nhắc nhanh: mesh và ZCL

- **Coordinator** (hub) lập mạng; **router** (thiết bị cắm điện: công tắc, ổ cắm) chuyển tiếp gói; **end device** (cảm biến pin) ngủ và nhận tin qua parent router.
- Mỗi thiết bị có các **endpoint**; mỗi endpoint có **cluster** theo Zigbee Cluster Library: On/Off (`0x0006`), Level Control (`0x0008`), Color Control (`0x0300`), Scenes (`0x0005`), Groups (`0x0004`)...
- Băng thông thực tế của Zigbee 2.4 GHz rất thấp so với WiFi, và mỗi gói phải đi qua nhiều hop. **Số gói gửi đi là tài nguyên khan hiếm nhất.**

## 1. Group: một lệnh thay cho N lệnh

"Tắt tất cả đèn tầng 1" với 20 đèn:

- **Unicast**: 20 lệnh, 20 ACK, mỗi lệnh có thể đi nhiều hop. Đèn tắt lệch nhau rõ rệt; nếu mạng bận, vài đèn trễ hoặc phải retry.
- **Group**: hub thêm 20 đèn vào group `0x0010` một lần (lệnh `Add Group` trên cluster Groups), sau đó chỉ gửi **một** lệnh multicast tới group. Các router broadcast trong mạng, đèn tắt gần như đồng thời.

Lưu ý: multicast/broadcast không có ACK ở tầng ứng dụng như unicast, và broadcast quá dày có thể làm nghẽn mạng (bảng broadcast transaction có giới hạn). Dùng group cho lệnh người dùng, không dùng cho truyền dữ liệu định kỳ. Sau khi gửi, hub nên dựa vào attribute report để cập nhật trạng thái thật của từng đèn.

```mermaid
flowchart LR
  subgraph Unicast["Không dùng group: N lệnh"]
    H1["Hub"] --> L1["Đèn 1"]
    H1 --> L2["Đèn 2"]
    H1 --> L3["Đèn 3"]
    H1 --> L4["Đèn 4"]
  end
  subgraph Group["Dùng group: 1 lệnh multicast"]
    H2["Hub"] -->|"group 0x0010"| G(("Group"))
    G --> M1["Đèn 1"]
    G --> M2["Đèn 2"]
    G --> M3["Đèn 3"]
    G --> M4["Đèn 4"]
  end
```


## 2. Scene: lưu trạng thái ngay trên thiết bị

Scene "Xem phim": đèn trần tắt, đèn hắt 20%, đèn LED màu cam. Thay vì hub gửi lệnh riêng cho từng đèn mỗi lần kích hoạt:

1. Thiết lập một lần: đưa các đèn về trạng thái mong muốn, gửi `Store Scene` (group, scene ID) — **mỗi đèn tự lưu** trạng thái của mình.
2. Kích hoạt: gửi **một** `Recall Scene` tới group.

Kết hợp group + scene, một scene phức tạp cho cả căn nhà chỉ tốn một gói.

## 3. Binding: automation không cần hub

Binding cho phép một thiết bị gửi lệnh **trực tiếp** tới thiết bị (hoặc group) khác. Ví dụ công tắc không dây bind cluster On/Off tới group đèn phòng khách: nhấn công tắc, lệnh đi thẳng tới đèn.

Lợi ích:

- Độ trễ thấp hơn (không đi vòng qua hub).
- **Vẫn hoạt động khi hub mất điện hoặc đang cập nhật firmware** — điều người dùng đánh giá rất cao.

Đánh đổi: logic nằm phân tán trên thiết bị; hub phải lưu lại bảng binding để hiển thị và khôi phục khi thay thiết bị. Mình dùng binding cho các cặp "công tắc → đèn" cố định, còn logic có điều kiện (theo giờ, theo cảm biến) chạy trên automation engine của hub.

```mermaid
sequenceDiagram
  participant SW as Công tắc Zigbee
  participant L as Đèn
  participant H as Hub
  Note over H: Hub chỉ cấu hình binding một lần
  H->>SW: Bind On/Off cluster → đèn (hoặc group)
  Note over H: Hub mất điện
  SW->>L: Toggle (gửi trực tiếp qua mesh)
  L-->>L: Bật/tắt
```


## 4. Attribute reporting: đừng polling

Hub cần biết trạng thái thiết bị. Polling 450 thiết bị mỗi vài giây sẽ làm sập mạng. Thay vào đó, cấu hình **reporting** (`Configure Reporting`) để thiết bị tự báo:

| Tham số | Ý nghĩa | Ví dụ cảm biến nhiệt |
|---|---|---|
| Min interval | Không báo dày hơn | 30 s |
| Max interval | Báo ít nhất mỗi... (heartbeat) | 900 s |
| Reportable change | Chỉ báo khi thay đổi đủ lớn | 0.5 °C |

Sai lầm hay gặp: để reportable change quá nhỏ với cảm biến dao động (công suất, độ ẩm) → hàng chục report mỗi phút từ một thiết bị. Nhân với hàng trăm thiết bị là nghẽn mạng.

## 5. Sức khoẻ mạng

- **Router đủ và đúng chỗ**: thiết bị pin chỉ ổn định khi có parent router tốt. Khuyên người dùng lắp thiết bị cắm điện rải đều.
- **Channel**: Zigbee 15, 20, 25 ít chồng lấn với WiFi kênh 1, 6, 11. Đổi channel sau khi mạng đã có hàng trăm thiết bị là việc rất khó — chọn đúng từ đầu.
- **Theo dõi LQI/RSSI** và bảng neighbor/route để phát hiện vùng sóng yếu.
- **Hàng đợi lệnh có giới hạn** trên hub: ưu tiên lệnh người dùng trước lệnh cấu hình nền, có timeout và retry có backoff.
- **End device ngủ**: lệnh gửi tới nó phải chờ nó thức dậy poll parent. Đừng coi "không phản hồi ngay" là lỗi.

## Kết

Ở quy mô nhỏ, Zigbee là giao thức. Ở quy mô lớn, Zigbee là bài toán quản lý tài nguyên mạng. Group, scene, binding và reporting được thiết kế đúng là cách để hàng trăm thiết bị cùng sống trong một băng tần chật chội — và để người dùng bấm công tắc là đèn sáng ngay.
