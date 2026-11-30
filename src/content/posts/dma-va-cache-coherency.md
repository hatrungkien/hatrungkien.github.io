---
title: 'DMA: từ nguyên lý đến những lỗi cache coherency khó tìm nhất'
description: 'Circular mode, double buffering, và vì sao dữ liệu DMA "đúng trên RAM nhưng sai khi CPU đọc" trên Cortex-M7 và Cortex-A.'
date: 2026-11-08
tags: ['hardware', 'c-cpp', 'embedded-linux']
---

DMA (Direct Memory Access) là bộ phận chuyển dữ liệu giữa ngoại vi và bộ nhớ mà không cần CPU chép từng byte. Dùng đúng, nó giải phóng CPU và cho phép nhận dữ liệu liên tục không mất mẫu. Dùng sai, nó tạo ra những lỗi thuộc loại khó tìm nhất: dữ liệu *thỉnh thoảng* sai, và sai theo cách không giống bug phần mềm thông thường.

## Nguyên lý

Một kênh DMA cần biết:

- **Nguồn** và **đích** (địa chỉ ngoại vi, địa chỉ RAM).
- **Số lượng** phần tử và **độ rộng** mỗi phần tử (byte/half-word/word) ở hai đầu.
- Có **tăng địa chỉ** sau mỗi lần chuyển không (RAM thì có, thanh ghi data của ngoại vi thì không).
- **Trigger**: ngoại vi nào yêu cầu chuyển (UART RX not empty, ADC end of conversion, timer...).

Khi xong (hoặc xong một nửa), DMA báo ngắt.

```mermaid
flowchart LR
  subgraph Polling["Không có DMA"]
    CPU1["CPU"] -->|"đọc từng byte"| P1["Ngoại vi"]
    CPU1 -->|"ghi từng byte"| R1["RAM"]
  end
  subgraph WithDMA["Có DMA"]
    CPU2["CPU: cấu hình 1 lần, làm việc khác"]
    P2["Ngoại vi"] -->|"request"| DMA["DMA controller"]
    DMA -->|"chuyển N byte"| R2["RAM"]
    DMA -->|"ngắt khi xong"| CPU2
  end
```


## Circular mode và double buffering

Với luồng dữ liệu liên tục (ADC, audio, UART tốc độ cao), cấu hình DMA ở **circular mode** trên một buffer, bật ngắt **half-transfer** và **transfer-complete**:

```c
#define N 512
static uint16_t adc_buf[2 * N];

void DMA_HalfCplt_IRQHandler(void) { process(&adc_buf[0], N); }   // nửa đầu đã đầy
void DMA_Cplt_IRQHandler(void)     { process(&adc_buf[N], N); }   // nửa sau đã đầy
```

Trong lúc CPU xử lý nửa đầu, DMA đang ghi nửa sau. Điều kiện sống còn: **xử lý một nửa phải xong trước khi DMA ghi đầy nửa còn lại**, có biên an toàn. Nếu không, dữ liệu bị ghi đè trong lúc đang xử lý — và lỗi chỉ lộ ra khi CPU bận.

Mẹo: trong `process()`, toggle một GPIO và đo bằng oscilloscope để thấy còn bao nhiêu thời gian dư.

## UART RX với DMA + idle line

Với giao thức có gói độ dài thay đổi, DMA circular + ngắt **idle line** của UART là bộ đôi kinh điển: idle line báo "đường truyền đã im lặng một khung", lúc đó đọc số byte DMA đã nhận (`NDTR`) để biết gói kết thúc ở đâu. Không mất byte, không ngắt cho mỗi byte.

## Lỗi kinh điển: cache coherency

Trên MCU có cache dữ liệu (Cortex-M7) và mọi SoC Cortex-A, CPU không đọc RAM trực tiếp mà qua cache. DMA thì làm việc thẳng với RAM. Hai bên có thể nhìn thấy **hai phiên bản khác nhau** của cùng một vùng nhớ.

| Hướng | Vấn đề | Cách xử lý |
|---|---|---|
| DMA ghi → CPU đọc (RX) | CPU đọc từ cache, thấy dữ liệu cũ | **Invalidate** cache vùng buffer trước khi đọc |
| CPU ghi → DMA đọc (TX) | Dữ liệu mới còn trong cache, chưa xuống RAM | **Clean** (flush) cache trước khi start DMA |

```c
/* TX */
fill(tx_buf, len);
SCB_CleanDCache_by_Addr((uint32_t *)tx_buf, len);
start_dma_tx(tx_buf, len);

/* RX, trong callback hoàn thành */
SCB_InvalidateDCache_by_Addr((uint32_t *)rx_buf, len);
parse(rx_buf, len);
```

### Bẫy alignment

Cache làm việc theo **cache line** (32 byte trên Cortex-M7). Nếu buffer không bắt đầu và kết thúc đúng ranh giới cache line, lệnh invalidate sẽ xoá luôn dữ liệu của **biến khác nằm chung line** — một biến hoàn toàn không liên quan bỗng bị "quay về giá trị cũ". Đây là lỗi mất nhiều ngày để tìm.

```c
#define CACHE_LINE 32
static uint8_t rx_buf[ROUND_UP(512, CACHE_LINE)] __attribute__((aligned(CACHE_LINE)));
```

### Cách khác: vùng non-cacheable

Dùng MPU đánh dấu một vùng RAM là non-cacheable và đặt mọi buffer DMA vào đó (qua linker section). Đơn giản hơn, đổi lại CPU truy cập vùng đó chậm hơn.

```mermaid
sequenceDiagram
  participant CPU
  participant Cache as D-cache
  participant RAM
  participant DMA
  CPU->>Cache: Ghi buffer TX (nằm trong cache)
  CPU->>Cache: Clean cache (đẩy xuống RAM)
  Cache->>RAM: Dữ liệu mới
  DMA->>RAM: Đọc buffer TX, gửi đi
  DMA->>RAM: Ghi buffer RX
  CPU->>Cache: Invalidate cache cho buffer RX
  CPU->>RAM: Đọc RX: thấy dữ liệu DMA vừa ghi
```


## Trên Linux

Đừng tự quản lý cache. Driver dùng **DMA API**:

- `dma_alloc_coherent()` cho buffer dùng lâu dài (descriptor ring).
- `dma_map_single()` / `dma_unmap_single()` cho buffer streaming — hàm map/unmap tự clean/invalidate đúng hướng.

Userspace muốn dùng DMA thì đi qua driver hoặc dma-buf, không tự chạm vào địa chỉ vật lý.

## Checklist khi DMA "không chạy"

1. Đã bật clock cho DMA controller và ngoại vi chưa?
2. Request/channel mapping đúng theo bảng trong reference manual chưa?
3. Buffer nằm ở vùng RAM mà DMA truy cập được (xem bus matrix)?
4. Data width hai đầu khớp nhau?
5. Có cache không? Đã clean/invalidate và align chưa?
6. Ngắt lỗi DMA (transfer error) có được bật và xử lý không?

DMA là nơi phần mềm gặp kiến trúc phần cứng trực diện nhất. Hiểu nó là bước chuyển từ "viết code chạy trên MCU" sang "hiểu MCU đang làm gì".
