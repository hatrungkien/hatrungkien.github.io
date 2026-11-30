---
title: 'Cross-compile với CMake: một codebase cho host, ARM Linux và MCU'
description: 'Toolchain file, sysroot, tách logic khỏi phần cứng để chạy unit test trên PC, và cấu trúc project giúp CI build được mọi target.'
date: 2025-09-21
tags: ['tools', 'c-cpp', 'embedded-linux']
---

Một codebase nhúng trưởng thành thường phải build cho nhiều nơi: **PC** để chạy unit test, **ARM Linux** cho sản phẩm chính, đôi khi cả **MCU** cho module phụ. Nếu mỗi target có một Makefile riêng, sớm muộn chúng sẽ lệch nhau. CMake với toolchain file là cách mình dùng để giữ một nguồn sự thật duy nhất.

## Cross toolchain là gì

Compiler chạy trên máy build (x86_64) nhưng sinh code cho máy đích (aarch64, armv7, Cortex-M). Tên thường theo **triplet**:

- `aarch64-linux-gnu-gcc`: ARM 64-bit, Linux, glibc.
- `arm-linux-gnueabihf-gcc`: ARM 32-bit, Linux, hard-float ABI.
- `arm-none-eabi-gcc`: ARM bare-metal (không OS).

Toolchain đi kèm một **sysroot**: header và thư viện của hệ thống đích. Link nhầm thư viện của máy host là lỗi kinh điển — chương trình build được nhưng không chạy trên board, hoặc chạy được nhưng crash vì sai version glibc.

Lấy toolchain từ đâu? Tốt nhất là từ **chính build system của sản phẩm** (SDK do Yocto `populate_sdk` hoặc Buildroot sinh ra) — đảm bảo khớp với rootfs trên thiết bị.

```mermaid
flowchart LR
  subgraph HOST["Máy build x86_64"]
    SRC["Source C/C++"] --> CC["aarch64-linux-gnu-gcc"]
    SYS["Sysroot: header + thư viện của máy đích"] --> CC
  end
  CC --> BIN["Binary aarch64"]
  BIN --> DEV["Thiết bị ARM Linux"]
```


## Toolchain file

```cmake
# cmake/aarch64-linux.cmake
set(CMAKE_SYSTEM_NAME Linux)
set(CMAKE_SYSTEM_PROCESSOR aarch64)

set(TOOLCHAIN_PREFIX aarch64-linux-gnu-)
set(CMAKE_C_COMPILER   ${TOOLCHAIN_PREFIX}gcc)
set(CMAKE_CXX_COMPILER ${TOOLCHAIN_PREFIX}g++)

set(CMAKE_SYSROOT $ENV{SDK_SYSROOT})

# Tìm thư viện/header chỉ trong sysroot, chương trình (công cụ build) chỉ trên host
set(CMAKE_FIND_ROOT_PATH_MODE_PROGRAM NEVER)
set(CMAKE_FIND_ROOT_PATH_MODE_LIBRARY ONLY)
set(CMAKE_FIND_ROOT_PATH_MODE_INCLUDE ONLY)
set(CMAKE_FIND_ROOT_PATH_MODE_PACKAGE ONLY)
```

Với MCU bare-metal, thêm:

```cmake
set(CMAKE_SYSTEM_NAME Generic)
set(CMAKE_TRY_COMPILE_TARGET_TYPE STATIC_LIBRARY)   # không thể link chương trình thử khi chưa có linker script
set(CMAKE_C_FLAGS_INIT "-mcpu=cortex-m4 -mthumb -mfpu=fpv4-sp-d16 -mfloat-abi=hard")
```

## Cấu trúc project: tách logic khỏi phần cứng

```text
project/
├── CMakeLists.txt
├── CMakePresets.json
├── cmake/                 # toolchain files
├── core/                  # logic thuần: parser, state machine, rule engine
├── hal/
│   ├── include/hal/       # interface: uart.h, gpio.h, storage.h
│   ├── linux/             # cài đặt cho Linux
│   └── fake/              # cài đặt giả cho test
├── app/                   # main, ghép core + hal
└── tests/                 # unit test, link core + hal/fake
```

```cmake
add_library(core STATIC core/parser.c core/fsm.c)
target_include_directories(core PUBLIC core/include hal/include)
target_compile_options(core PRIVATE -Wall -Wextra -Werror)

if(BUILD_TESTING)
  add_subdirectory(tests)        # chỉ khi build cho host
else()
  add_executable(app app/main.c)
  target_link_libraries(app PRIVATE core hal_linux)
endif()
```

Phần lớn bug nằm ở **core** — và core chạy được trên PC với test framework, sanitizer, debugger đầy đủ, nhanh gấp nhiều lần so với nạp lên board.

## CMakePresets: mọi người build giống nhau

```json
{
  "version": 6,
  "configurePresets": [
    { "name": "host-test", "binaryDir": "build/host",
      "cacheVariables": { "BUILD_TESTING": "ON", "CMAKE_BUILD_TYPE": "Debug",
                          "CMAKE_C_FLAGS": "-fsanitize=address,undefined" } },
    { "name": "aarch64-release", "binaryDir": "build/aarch64",
      "toolchainFile": "${sourceDir}/cmake/aarch64-linux.cmake",
      "cacheVariables": { "BUILD_TESTING": "OFF", "CMAKE_BUILD_TYPE": "Release" } }
  ]
}
```

```bash
cmake --preset host-test && cmake --build --preset host-test && ctest --test-dir build/host
cmake --preset aarch64-release && cmake --build build/aarch64
```

CI chạy đúng hai lệnh đó cho mỗi merge request. Kết hợp với **Docker image chứa SDK** cố định version, "chạy được trên máy tôi" trở thành "chạy được ở mọi nơi".

```mermaid
flowchart TD
  CODE["Một codebase"] --> P1["preset host-test"]
  CODE --> P2["preset aarch64-release"]
  CODE --> P3["preset cortex-m4"]
  P1 --> T["Unit test + sanitizer trên PC"]
  P2 --> L["Image cho ARM Linux"]
  P3 --> F["Firmware MCU"]
```


## Những chi tiết đáng chú ý

- **`compile_commands.json`** (`-DCMAKE_EXPORT_COMPILE_COMMANDS=ON`): clangd và IDE hiểu đúng header của sysroot, điều hướng code chính xác.
- **Kích thước binary** quan trọng với MCU: theo dõi bằng `arm-none-eabi-size` và map file trong CI, báo lỗi khi vượt ngưỡng.
- **Debug symbol**: build release với `-g`, tách symbol ra file riêng (`objcopy --only-keep-debug`) để lưu cho phân tích core dump, còn image trên thiết bị thì strip.
- **Đừng hard-code đường dẫn** toolchain trong CMakeLists.txt — để toolchain file và biến môi trường lo.
- **Reproducible build**: pin version toolchain, dùng `SOURCE_DATE_EPOCH`, tránh nhúng thời gian build vào binary nếu không cần.

## Kết

Cross-compile không khó, nhưng làm cho nó **gọn và tái lập được** cần kỷ luật ngay từ đầu dự án. Phần thưởng lớn nhất không phải là build cho ARM, mà là chạy được phần lớn code trên PC — nơi test nhanh, debug dễ và CI miễn phí.
