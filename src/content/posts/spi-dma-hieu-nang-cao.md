---
title: 'SPI tốc độ cao với DMA: từ polling đến double buffering'
description: 'Bốn mode của SPI, chip select đúng cách, vì sao polling không đủ ở vài chục MHz, và cách dùng DMA với double buffer để CPU gần như rảnh tay.'
date: 2025-11-30
tags: ['hardware', 'c-cpp']
---

SPI là bus nhanh nhất mà hầu hết MCU có: màn hình, flash NOR, ADC tốc độ cao, module radio đều dùng nó. Ở tốc độ vài chục MHz, cách bạn điều khiển SPI quyết định CPU còn thời gian làm việc khác hay không.

## Bốn mode SPI

Hai tham số **CPOL** (mức nghỉ của clock) và **CPHA** (lấy mẫu ở cạnh thứ nhất hay thứ hai) tạo ra 4 mode. Sai mode là lỗi phổ biến nhất: dữ liệu đọc về bị dịch 1 bit hoặc toàn rác.

| Mode | CPOL | CPHA | Clock nghỉ | Lấy mẫu ở |
|---|---|---|---|---|
| 0 | 0 | 0 | Thấp | Cạnh lên |
| 1 | 0 | 1 | Thấp | Cạnh xuống |
| 2 | 1 | 0 | Cao | Cạnh xuống |
| 3 | 1 | 1 | Cao | Cạnh lên |

Luôn xác nhận bằng timing diagram trong datasheet của slave và bằng [logic analyzer](/posts/logic-analyzer-debug-uart-i2c-spi/) — đừng tin vào tên mode trong code mẫu.

## Ba cách truyền dữ liệu

```mermaid
flowchart LR
  subgraph P["Polling"]
    P1["CPU ghi byte"] --> P2["CPU chờ cờ TXE/RXNE"] --> P1
  end
  subgraph I["Ngắt"]
    I1["Ngắt mỗi byte"] --> I2["ISR ghi/đọc thanh ghi"]
  end
  subgraph D["DMA"]
    D1["CPU cấu hình 1 lần"] --> D2["DMA chuyển N byte"] --> D3["Ngắt khi xong"]
  end
```

Ở 24 MHz, một byte mất khoảng 330 ns. Ngắt cho mỗi byte nghĩa là hàng triệu ngắt mỗi giây — CPU không còn làm được gì khác. Với khối dữ liệu lớn hơn vài chục byte, **DMA là lựa chọn mặc định**.

```mermaid
xychart-beta
  title "Thời gian CPU bận khi gửi 4 KB ở 24 MHz (ước tính, %)"
  x-axis ["Polling", "Ngắt từng byte", "DMA"]
  y-axis "% CPU" 0 --> 100
  bar [100, 85, 3]
```

## Chip select: chi tiết nhỏ, lỗi lớn

- Nhiều slave yêu cầu CS **giữ thấp suốt một lệnh** nhiều byte. Hardware NSS của một số MCU tự nhả CS giữa các byte — dùng GPIO điều khiển thủ công.
- Chờ DMA **và** cờ BUSY của SPI kết thúc trước khi kéo CS lên; ngắt "DMA complete" có thể đến trước khi byte cuối rời khỏi shift register.
- Tôn trọng thời gian setup/hold của CS trong datasheet (ví dụ 50 ns trước cạnh clock đầu tiên).

## Double buffering cho luồng dữ liệu liên tục

Với ADC lấy mẫu liên tục hay stream audio, dùng DMA ở chế độ **circular** với hai nửa buffer:

```mermaid
sequenceDiagram
  participant DMA
  participant BA as Buffer A
  participant BB as Buffer B
  participant CPU
  DMA->>BA: Ghi nửa đầu
  DMA-->>CPU: Ngắt half-transfer
  par
    DMA->>BB: Ghi nửa sau
  and
    CPU->>BA: Xử lý nửa đầu
  end
  DMA-->>CPU: Ngắt transfer-complete
  par
    DMA->>BA: Ghi đè nửa đầu
  and
    CPU->>BB: Xử lý nửa sau
  end
```

Điều kiện bắt buộc: **CPU phải xử lý xong một nửa trước khi DMA quay lại ghi đè nó**. Đo thời gian xử lý bằng GPIO toggle + oscilloscope và giữ biên an toàn.

## Những cái bẫy khi dùng DMA với SPI

- **Cache:** trên MCU có D-cache (Cortex-M7), phải clean cache trước khi DMA đọc buffer và invalidate sau khi DMA ghi. Chi tiết trong bài [DMA và cache coherency](/posts/dma-va-cache-coherency/).
- **Căn lề và vùng nhớ:** một số DMA không truy cập được mọi vùng RAM (ví dụ DTCM).
- **Full-duplex:** SPI luôn nhận khi gửi. Nếu chỉ gửi, vẫn phải xử lý dữ liệu nhận (hoặc tắt RX) để tránh overrun.
- **Độ dài 0 và buffer trên stack:** buffer DMA trên stack của hàm đã return là lỗi rất khó tìm.

## Tối ưu thêm

- Gom nhiều lệnh nhỏ thành một giao dịch lớn khi slave cho phép.
- Dùng **Quad-SPI / Octo-SPI** cho flash ngoài, kèm chế độ memory-mapped để CPU đọc trực tiếp.
- Tăng tần số clock từ từ và kiểm tra chất lượng tín hiệu trên board thật — dây dài, connector và đầu đo đều làm méo cạnh xung.

## Kết

SPI dễ chạy nhưng khó chạy nhanh và ổn định. Chọn đúng mode, kiểm soát CS, dùng DMA cho khối lớn và tính toán thời gian xử lý cho buffer — bốn việc đó giải quyết phần lớn vấn đề hiệu năng SPI mình từng gặp.
