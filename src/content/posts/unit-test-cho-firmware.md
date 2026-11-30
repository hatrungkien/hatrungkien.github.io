---
title: 'Unit test cho firmware: chạy phần lớn code trên PC'
description: 'Tách logic khỏi phần cứng, fake và mock HAL, test state machine và parser trên host, đo coverage, và những gì vẫn phải test trên board thật.'
date: 2026-03-01
tags: ['c-cpp', 'tools', 'architecture']
---

"Firmware không unit test được vì nó phụ thuộc phần cứng" — mình từng tin như vậy. Thực tế là chỉ một phần nhỏ code chạm trực tiếp vào thanh ghi; phần còn lại là logic: parser, state machine, tính toán, xử lý lỗi. Phần đó test được trên PC, nhanh hơn nạp lên board hàng trăm lần.

## Kim tự tháp test cho thiết bị nhúng

```mermaid
flowchart TD
  E["Test hệ thống trên thiết bị thật (ít, chậm, đắt)"]
  H["Hardware-in-the-loop: firmware thật + mô phỏng ngoại vi"]
  I["Integration test trên host: nhiều module + HAL giả"]
  U["Unit test trên host (nhiều, nhanh, rẻ)"]
  E --- H --- I --- U
```

Mục tiêu: phần lớn bug bị bắt ở tầng dưới cùng, nơi chạy trong vài giây trên mỗi lần commit.

## Kiến trúc cho phép test

```mermaid
flowchart LR
  subgraph Core["core/ (C thuần, không include header của chip)"]
    P["protocol parser"]
    S["state machine"]
    R["rule engine"]
  end
  HAL["hal/include: uart.h, gpio.h, clock.h"]
  Core --> HAL
  HAL --> REAL["hal/stm32: thanh ghi thật"]
  HAL --> FAKE["hal/fake: dùng trong test"]
```

Quy tắc đơn giản: **thư mục `core/` không được include header của nhà sản xuất chip**. Kiểm tra quy tắc này bằng CI (grep hoặc cấu hình include path riêng). Chi tiết cấu trúc CMake có trong bài [cross-compile với CMake](/posts/cross-compile-toolchain-cmake/).

## Fake thời gian: chìa khoá để test timeout

```c
/* hal/clock.h */
uint32_t clock_ms(void);

/* hal/fake/clock_fake.c */
static uint32_t now;
uint32_t clock_ms(void) { return now; }
void fake_clock_advance(uint32_t ms) { now += ms; }
```

```c
TEST(conn_fsm, retries_after_backoff)
{
    conn_t c; conn_init(&c);
    conn_handle(&c, EV_HAS_CONFIG);
    conn_handle(&c, EV_FAILED);
    ASSERT_EQ(c.state, ST_BACKOFF);

    fake_clock_advance(4999); conn_tick(&c);
    ASSERT_EQ(c.state, ST_BACKOFF);           /* chưa hết 5 s */

    fake_clock_advance(1);    conn_tick(&c);
    ASSERT_EQ(c.state, ST_CONNECTING);
}
```

Test timeout 5 giây chạy trong vài micro-giây và luôn cho cùng một kết quả — điều không thể có với `sleep()` thật.

## Fake và mock

- **Fake**: cài đặt đơn giản nhưng chạy thật (UART ghi vào buffer, flash là một mảng trong RAM). Dùng cho phần lớn test.
- **Mock**: kiểm tra *cách* module gọi dependency ("phải gọi `gpio_write(LED, 1)` đúng một lần"). Hữu ích nhưng dễ làm test giòn — dùng có chừng mực.
- Công cụ: Unity/CMock/Ceedling cho C thuần, GoogleTest/GoogleMock nếu dùng C++ trên host, `fff` (fake function framework) gọn nhẹ cho C.

## Test những thứ đáng test nhất

1. **Parser và giao thức**: frame hợp lệ, frame hỏng, độ dài vượt giới hạn, dữ liệu ngẫu nhiên. Kết hợp với **fuzzing** (libFuzzer) — cách nhanh nhất để tìm crash trong parser.
2. **State machine**: mọi chuyển trạng thái, sự kiện không hợp lệ ở từng trạng thái.
3. **Tính toán số học**: tràn số, chia cho 0, fixed-point, giá trị biên.
4. **Đường xử lý lỗi**: fake trả về lỗi (flash ghi thất bại, malloc trả NULL) để chắc chắn code không crash hay leak.

## Coverage: thước đo, không phải mục tiêu

```bash
cmake --preset host-test -DCMAKE_C_FLAGS="--coverage"
ctest --test-dir build/host
gcovr -r . --html-details coverage.html
```

Coverage cho biết **dòng nào chưa từng chạy** trong test — đặc biệt hữu ích để thấy các nhánh xử lý lỗi bị bỏ quên. Nhưng 100% coverage không có nghĩa là không có bug.

## Những gì vẫn phải test trên board

- Timing thật, ngắt, DMA, cache.
- Driver và tương tác với phần cứng ngoài.
- Tiêu thụ điện năng, nhiệt độ, nhiễu.
- Kịch bản mất điện, OTA, chạy dài ngày.

Đó là việc của HIL và test hệ thống — xem bài [CI/CD cho firmware](/posts/ci-cd-cho-firmware/).

## Kết

Unit test cho firmware không đòi hỏi framework phức tạp, mà đòi hỏi **kiến trúc tách logic khỏi phần cứng**. Khi đã có điều đó, bạn sẽ ngạc nhiên vì phần code chạy được trên PC lớn đến mức nào.
