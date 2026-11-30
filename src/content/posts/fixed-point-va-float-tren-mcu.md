---
title: 'Fixed-point và float trên MCU: khi nào dùng cái nào'
description: 'Chi phí của float trên MCU có và không có FPU, định dạng Q, nhân chia không tràn số, làm tròn, và các mẹo như dùng đơn vị nhỏ hơn thay vì số thập phân.'
date: 2026-07-19
tags: ['c-cpp', 'hardware']
---

Đọc cảm biến nhiệt độ, điều khiển PID, lọc tín hiệu ADC — firmware đầy những phép tính có phần thập phân. Trên PC, bạn dùng `double` không cần nghĩ. Trên MCU, lựa chọn giữa float và fixed-point ảnh hưởng tới tốc độ, kích thước code, độ chính xác và cả tính đúng đắn.

## Chi phí thật của float

```mermaid
xychart-beta
  title "Số chu kỳ cho một phép nhân (ước tính, Cortex-M)"
  x-axis ["int32", "Q15/Q31", "float có FPU (M4F)", "float không FPU (M0)", "double không FPU"]
  y-axis "chu kỳ" 0 --> 120
  bar [1, 2, 3, 50, 100]
```

- **MCU có FPU single-precision** (Cortex-M4F, M7, M33 có FPU): `float` gần nhanh như số nguyên. Nhưng `double` vẫn bị giả lập bằng phần mềm (trừ M7 có FPU double).
- **MCU không có FPU** (Cortex-M0/M0+/M3): mọi phép float đều gọi hàm thư viện, chậm hàng chục lần và thêm vài KB code.
- Một hằng số viết `0.1` (không có `f`) là `double` → kéo cả phép tính sang double. Bật `-Wdouble-promotion` để bắt lỗi này.

## Định dạng Q

Fixed-point lưu số thực dưới dạng số nguyên với **vị trí dấu phẩy cố định**. Q15 dùng `int16_t`, 15 bit cho phần thập phân, biểu diễn khoảng [-1, 1).

```mermaid
flowchart LR
  subgraph Q["Q16.16 trong int32_t"]
    S["bit dấu"] --- I["15 bit phần nguyên"] --- F["16 bit phần thập phân"]
  end
  X["giá trị thực = số nguyên / 2^16"] --> Q
```

```c
typedef int32_t q16_t;                     /* Q16.16 */
#define Q16(x)      ((q16_t)((x) * 65536.0f + ((x) >= 0 ? 0.5f : -0.5f)))
#define Q16_TO_F(q) ((float)(q) / 65536.0f)

static inline q16_t q16_mul(q16_t a, q16_t b)
{
    return (q16_t)(((int64_t)a * b + (1 << 15)) >> 16);   /* nhân 64-bit, làm tròn */
}

static inline q16_t q16_div(q16_t a, q16_t b)
{
    return (q16_t)(((int64_t)a << 16) / b);
}
```

Ba điểm phải nhớ:

1. **Nhân hai số Q16 cho kết quả Q32** → cần trung gian 64-bit rồi dịch về, nếu không sẽ tràn.
2. **Làm tròn** (cộng nửa bit cuối) trước khi dịch, nếu không sai số tích luỹ luôn lệch về một phía.
3. **Bão hoà (saturation)** thay vì tràn quay vòng cho tín hiệu điều khiển: giá trị vượt giới hạn nên kẹp ở max, không nhảy sang số âm.

## Cách đơn giản hơn: đổi đơn vị

Rất nhiều trường hợp không cần Q-format, chỉ cần **dùng đơn vị nhỏ hơn**:

| Thay vì | Dùng |
|---|---|
| 23.45 °C (float) | 2345 centi-độ (`int16_t`) |
| 3.3 V | 3300 mV |
| 1.5 giây | 1500 ms |
| 12.5% | 125 phần nghìn |

Giao thức truyền thông và lưu trữ cũng nên dùng số nguyên với đơn vị rõ ràng — tránh vấn đề định dạng float giữa các nền tảng và dễ đọc khi debug.

## Ví dụ: chuyển đổi ADC sang nhiệt độ

```c
/* NTC tuyến tính hoá: T = (adc * 330 / 4095 - 50) °C, trả về centi-độ */
int16_t adc_to_centi_celsius(uint16_t adc)
{
    int32_t mv_x100 = (int32_t)adc * 33000 / 4095;   /* điện áp × 100, không tràn int32 */
    return (int16_t)(mv_x100 - 5000);
}
```

Thứ tự phép tính quan trọng: **nhân trước, chia sau** để giữ độ chính xác, và kiểm tra giá trị lớn nhất của tích trung gian để chắc chắn không tràn.

## Khi nào float là lựa chọn đúng

- MCU có FPU, và thuật toán có khoảng giá trị rộng (lọc Kalman, xử lý tín hiệu phức tạp).
- Code dễ đọc và dễ kiểm chứng quan trọng hơn vài chu kỳ CPU.
- Bạn cần hàm toán học phức tạp (`sinf`, `logf`) mà viết bản fixed-point tốn công.

Ngay cả khi dùng float: dùng `float` chứ không phải `double`, hậu tố `f` cho hằng số, và nhớ rằng float **không cộng dồn chính xác** — bộ đếm thời gian hay tổng năng lượng tích luỹ lâu dài nên dùng số nguyên.

## Kết

Không có câu trả lời chung: MCU có FPU thì float thường là lựa chọn đơn giản và đủ nhanh; MCU không có FPU hoặc cần tính toán xác định thì fixed-point và đơn vị số nguyên thắng. Điều quan trọng là chọn có chủ đích, và hiểu rõ tràn số, làm tròn và chi phí của từng phép tính.
