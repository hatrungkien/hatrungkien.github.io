---
title: 'Memory leak và phân mảnh heap: kẻ giết thiết bị chạy lâu ngày'
description: 'Vì sao thiết bị chạy tốt một tuần rồi treo, khác biệt giữa leak và fragmentation, công cụ tìm leak trên Linux và MCU, và các mẫu cấp phát an toàn cho firmware.'
date: 2026-02-15
tags: ['c-cpp', 'debugging', 'rtos']
---

Thiết bị nhúng thường chạy liên tục hàng tháng, hàng năm. Một lỗi rò rỉ 100 byte mỗi giờ không bao giờ lộ ra trong buổi test hai tiếng, nhưng sau ba tuần ngoài hiện trường, thiết bị bắt đầu từ chối kết nối mới, rồi treo. Đây là cách mình tìm và phòng tránh loại lỗi này.

## Leak và fragmentation khác nhau thế nào

```mermaid
xychart-beta
  title "Heap còn trống theo thời gian (KB)"
  x-axis ["Ngày 1", "Ngày 3", "Ngày 7", "Ngày 14", "Ngày 21", "Ngày 28"]
  y-axis "KB" 0 --> 100
  line [92, 85, 71, 50, 28, 6]
  line [92, 90, 91, 89, 90, 90]
```

- Đường giảm đều: **leak** — bộ nhớ được cấp phát và không bao giờ được giải phóng.
- Đường gần như phẳng nhưng cấp phát vẫn có thể thất bại: **fragmentation** — tổng bộ nhớ trống đủ, nhưng không có khối liên tục nào đủ lớn.

```mermaid
flowchart LR
  A["Dùng 4K"] --- B["Trống 1K"] --- C["Dùng 2K"] --- D["Trống 1K"] --- E["Dùng 3K"] --- F["Trống 1K"]
```

Ở ví dụ trên còn 3 KB trống, nhưng `malloc(2048)` vẫn thất bại.

## Đo trước khi đoán

Mọi firmware chạy lâu nên xuất ra định kỳ:

- **Heap trống hiện tại** và **mức thấp nhất từng đạt** (FreeRTOS: `xPortGetFreeHeapSize()`, `xPortGetMinimumEverFreeHeapSize()`).
- **Khối trống lớn nhất** — chỉ số trực tiếp của fragmentation.
- Trên Linux: `VmRSS` trong `/proc/<pid>/status` và `smaps_rollup`, theo dõi theo thời gian.

Đưa các con số này vào telemetry. Một biểu đồ như trên từ thiết bị thật đáng giá hơn mọi phỏng đoán.

## Tìm leak trên Linux

```bash
valgrind --leak-check=full --show-leak-kinds=definite ./hub-agent
# hoặc build với AddressSanitizer (nhanh hơn nhiều)
gcc -fsanitize=address -fno-omit-frame-pointer -g ...
ASAN_OPTIONS=detect_leaks=1 ./hub-agent
heaptrack ./hub-agent        # biểu đồ cấp phát theo call stack
```

Chạy các bài test chức năng lặp đi lặp lại (kết nối/ngắt kết nối 1000 lần, thêm/xoá thiết bị) dưới ASan trên PC: đa số leak lộ ra ở đường xử lý lỗi — nhánh `if (err) return -1;` quên `free`.

## Tìm leak trên MCU

Không có Valgrind, nhưng vẫn có cách:

1. **Bọc malloc/free** để ghi lại địa chỉ, kích thước và địa chỉ gọi (`__builtin_return_address(0)`).
2. Chụp danh sách khối đang dùng ở hai thời điểm, so sánh: khối nào xuất hiện thêm mà không mất đi.
3. Đếm cấp phát theo "tag" (module) để biết module nào tăng.

```c
void *dbg_malloc(size_t n, const char *tag)
{
    void *p = malloc(n);
    if (p) heap_track_add(p, n, tag, __builtin_return_address(0));
    else   heap_report_failure(n, tag);
    return p;
}
```

## Mẫu cấp phát an toàn cho firmware

```mermaid
flowchart TD
  Q{"Dữ liệu có kích thước và số lượng biết trước?"}
  Q -- có --> S["Cấp phát tĩnh / lúc khởi động"]
  Q -- không --> R{"Kích thước giống nhau?"}
  R -- có --> P["Memory pool / slab (khối cố định)"]
  R -- không --> L{"Vòng đời theo từng request?"}
  L -- có --> A["Arena: cấp phát nối tiếp, giải phóng cả khối"]
  L -- không --> H["Heap thường + giám sát chặt"]
```

- **Cấp phát hết lúc khởi động** cho mọi thứ có số lượng cố định (buffer, task, queue). Nhiều chuẩn an toàn cấm `malloc` sau khi khởi tạo xong.
- **Memory pool** với khối cùng kích thước không bao giờ bị phân mảnh.
- **Arena** cho xử lý một request: cấp phát nối tiếp, giải phóng tất cả một lần khi xong.
- Trong C++: dùng **RAII** và smart pointer, tránh `new`/`delete` rải rác.

## Những nguồn leak ít ai nghĩ tới

- **Thư viện bên thứ ba** giữ cache nội bộ tăng dần (DNS, TLS session, JSON parser).
- **Timer và callback** đăng ký mỗi lần kết nối mà không huỷ khi ngắt kết nối.
- **File descriptor và socket**: không phải RAM, nhưng hết cũng gây ra cùng triệu chứng.
- **Log buffer** trong RAM không có giới hạn.

## Kết

Leak và fragmentation không gây lỗi ngay, nên chúng sống sót qua mọi buổi test ngắn. Cách phòng tốt nhất là **đo liên tục** (heap trống, mức thấp nhất, khối lớn nhất), **test chịu tải dài** và **thiết kế cấp phát có chủ đích** ngay từ đầu.
