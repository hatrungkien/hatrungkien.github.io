---
title: 'Ghi dữ liệu an toàn khi mất điện: write-temp, fsync, rename và hơn thế'
description: 'Vì sao file cấu hình hỏng sau khi rút điện, mẫu ghi atomic trên Linux, SQLite WAL, và cách lưu cấu hình trên flash của MCU.'
date: 2025-12-21
tags: ['storage', 'embedded-linux', 'c-cpp']
---

Thiết bị gia dụng và smart home không có nút "Shut down". Người dùng rút phích, cầu dao nhảy, mất điện khu vực — vào bất kỳ thời điểm nào, kể cả khi phần mềm đang ghi file cấu hình. Một file cấu hình hỏng có thể khiến thiết bị không khởi động được hoặc mất toàn bộ thiết lập của người dùng. Đây là những mẫu mình dùng để điều đó không xảy ra.

## Vì sao file bị hỏng?

```c
FILE *f = fopen("/data/config.json", "w");   /* file bị cắt về 0 byte NGAY TẠI ĐÂY */
fwrite(json, 1, len, f);                    /* dữ liệu nằm trong buffer của libc */
fclose(f);                                  /* dữ liệu vào page cache của kernel, chưa xuống flash */
```

Mất điện ở bất kỳ điểm nào sau `fopen` đều có thể để lại file rỗng, hoặc file chứa một phần dữ liệu. Ngay cả sau `fclose`, dữ liệu có thể vẫn nằm trong RAM vài giây.

## Mẫu chuẩn: ghi tạm → fsync → rename → fsync thư mục

```c
int save_atomic(const char *dir, const char *name, const void *buf, size_t len)
{
    char tmp[256], dst[256];
    snprintf(tmp, sizeof tmp, "%s/.%s.tmp", dir, name);
    snprintf(dst, sizeof dst, "%s/%s", dir, name);

    int fd = open(tmp, O_WRONLY | O_CREAT | O_TRUNC | O_CLOEXEC, 0644);
    if (fd < 0) return -1;
    if (write_all(fd, buf, len) < 0 || fsync(fd) < 0) { close(fd); unlink(tmp); return -1; }
    close(fd);

    if (rename(tmp, dst) < 0) { unlink(tmp); return -1; }   /* atomic trên cùng filesystem */

    int dfd = open(dir, O_RDONLY | O_DIRECTORY | O_CLOEXEC);
    if (dfd >= 0) { fsync(dfd); close(dfd); }              /* lưu bền thao tác rename */
    return 0;
}
```

- `rename()` thay thế file đích một cách **atomic**: sau khi mất điện, bạn thấy file cũ nguyên vẹn hoặc file mới nguyên vẹn, không bao giờ nửa nọ nửa kia.
- `fsync(fd)` trước `rename` đảm bảo nội dung file mới đã xuống thiết bị lưu trữ trước khi nó "trở thành" file thật.
- `fsync` thư mục đảm bảo chính thao tác rename đã được ghi bền.
- File tạm phải nằm **cùng filesystem** với file đích.

```mermaid
sequenceDiagram
  participant App
  participant FS as Filesystem
  participant Flash
  App->>FS: write(config.tmp)
  App->>FS: fsync(config.tmp)
  FS->>Flash: Dữ liệu file mới
  App->>FS: rename(config.tmp → config.json)
  App->>FS: fsync(thư mục)
  FS->>Flash: Metadata (rename)
  Note over App,Flash: Mất điện ở bất kỳ bước nào: còn file cũ hoặc file mới, không bao giờ nửa vời
```


## Thêm một lớp: checksum và bản dự phòng

Phần cứng lưu trữ cũng có thể sai (flash sắp hỏng, bit lỗi). Với dữ liệu sống còn:

- Lưu kèm **CRC32 hoặc SHA-256** và **version** của định dạng trong file.
- Giữ **hai bản** (`config.json` và `config.json.bak`). Khi đọc: thử bản chính, nếu checksum sai thì dùng bản dự phòng và ghi lại bản chính.
- Có **giá trị mặc định an toàn** khi cả hai đều hỏng — thiết bị vẫn khởi động được và cho phép người dùng cấu hình lại.

## SQLite: dùng đúng chế độ

SQLite đã được thiết kế để chịu mất điện, *nếu* bạn không tắt các cơ chế bảo vệ của nó:

```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;   -- với WAL: bền tới checkpoint, cân bằng tốt với tuổi thọ flash
```

- **WAL** cho phép đọc và ghi đồng thời, và ít fsync hơn chế độ rollback journal.
- `synchronous = OFF` nhanh hơn nhưng có thể làm hỏng database khi mất điện — không dùng cho dữ liệu quan trọng.
- Gom nhiều thay đổi vào **một transaction**: an toàn hơn và giảm ghi xuống flash rất nhiều.

## Filesystem và mount option

- Phân vùng dữ liệu dùng filesystem có **journal** (ext4) hoặc thiết kế cho flash (f2fs, UBIFS trên raw NAND).
- Rootfs **read-only** (squashfs): không thể bị hỏng do mất điện vì không bao giờ được ghi.
- Mặc định ext4 (`data=ordered`) đảm bảo metadata không trỏ tới dữ liệu rác, nhưng **không** thay thế cho fsync của ứng dụng.

## Trên MCU: flash nội không có filesystem

Flash của MCU xoá theo sector và có số chu kỳ xoá giới hạn. Ghi đè cấu hình tại chỗ là rủi ro kép: mất điện giữa lúc xoá sector = mất hết.

Các giải pháp:

- **Hai sector luân phiên** (A/B): ghi bản mới vào sector còn lại, kèm số thứ tự và CRC, chỉ đánh dấu hợp lệ sau khi ghi xong. Khi khởi động, chọn bản hợp lệ có số thứ tự cao nhất.
- **Log-structured key-value**: ghi các bản ghi mới nối tiếp, khi đầy thì gom lại sang sector mới. Zephyr **NVS/ZMS**, ESP-IDF **NVS** và **LittleFS** đều làm việc này và đã được kiểm chứng — dùng chúng thay vì tự viết.

```mermaid
flowchart LR
  subgraph A["Sector A"]
    A1["Bản ghi seq=41, CRC OK"]
  end
  subgraph B["Sector B"]
    B1["Bản ghi seq=42, CRC OK"]
  end
  BOOT["Khởi động"] --> CHK{"Chọn bản hợp lệ có seq lớn nhất"}
  A --> CHK
  B --> CHK
  CHK --> USE["Dùng seq=42; lần ghi tới vào Sector A"]
```


## Phần cứng có thể giúp

- Mạch phát hiện sụt áp (power-fail interrupt) + tụ đủ lớn cho vài chục mili-giây: đủ để hoàn tất một lần ghi đang dở hoặc lưu trạng thái tối thiểu.
- Ngưỡng brown-out reset hợp lý: chip không tiếp tục ghi khi điện áp đã thấp.

## Kiểm chứng bằng cách cắt điện thật

Lý thuyết là chưa đủ. Dựng một bài test:

1. Relay điều khiển nguồn của thiết bị, script trên PC điều khiển relay.
2. Thiết bị liên tục ghi cấu hình/database.
3. Cắt điện ở thời điểm ngẫu nhiên, bật lại, kiểm tra tính toàn vẹn qua UART/SSH.
4. Lặp **hàng nghìn lần**, chạy qua đêm.

Những lỗi hiếm (1/2000 lần) chỉ xuất hiện theo cách này — và với sản phẩm có hàng chục nghìn thiết bị, 1/2000 là chuyện xảy ra mỗi ngày.

## Kết

Mất điện không phải là trường hợp ngoại lệ — nó là một trạng thái hoạt động bình thường của thiết bị nhúng. Thiết kế mọi thao tác ghi với câu hỏi: *"Nếu điện tắt ngay sau dòng này, lần khởi động tới sẽ thấy gì?"*
