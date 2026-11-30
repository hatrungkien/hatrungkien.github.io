---
title: 'Viết kernel module đầu tiên: character device, ioctl và poll'
description: 'Từ module hello world đến một character driver hoàn chỉnh: file_operations, copy_to_user, wait queue, poll, và những quy tắc khác biệt giữa kernel space và user space.'
date: 2026-02-01
tags: ['embedded-linux', 'kernel', 'c-cpp']
---

Phần lớn thời gian, lập trình viên Embedded Linux dùng driver có sẵn. Nhưng khi phần cứng tuỳ biến cần một interface đặc biệt — một FPGA trên bus, một ngoại vi cần phản hồi nhanh hơn user space cho phép — bạn cần viết driver. Character device là điểm khởi đầu tự nhiên nhất.

## User space nói chuyện với driver thế nào

```mermaid
flowchart TD
  subgraph US["User space"]
    APP["Ứng dụng: open/read/write/ioctl/poll"]
  end
  subgraph KS["Kernel space"]
    VFS["VFS"]
    DRV["mydev driver: file_operations"]
    IRQ["ISR / threaded IRQ"]
  end
  HW["Phần cứng (thanh ghi MMIO, ngắt)"]
  APP -- "system call" --> VFS
  VFS --> DRV
  DRV <--> HW
  HW -- "ngắt" --> IRQ
  IRQ -- "đánh thức wait queue" --> DRV
```

## Module tối thiểu

```c
#include <linux/module.h>
#include <linux/init.h>

static int __init mydev_init(void)
{
    pr_info("mydev: loaded\n");
    return 0;
}

static void __exit mydev_exit(void)
{
    pr_info("mydev: unloaded\n");
}

module_init(mydev_init);
module_exit(mydev_exit);
MODULE_LICENSE("GPL");
```

```bash
make -C $KERNEL_SRC M=$PWD modules
insmod mydev.ko && dmesg | tail -1
rmmod mydev
```

## Character device với misc device

`misc_register` là cách đơn giản nhất để có một file `/dev/mydev` mà không phải tự quản lý major/minor number:

```c
static const struct file_operations mydev_fops = {
    .owner          = THIS_MODULE,
    .open           = mydev_open,
    .read           = mydev_read,
    .write          = mydev_write,
    .unlocked_ioctl = mydev_ioctl,
    .poll           = mydev_poll,
    .release        = mydev_release,
};

static struct miscdevice mydev_misc = {
    .minor = MISC_DYNAMIC_MINOR,
    .name  = "mydev",
    .fops  = &mydev_fops,
};
```

Trong driver thật, đăng ký này nằm trong hàm `probe()` của platform driver, được gọi khi kernel tìm thấy node tương ứng trong [device tree](/posts/device-tree-va-platform-driver/).

## read() blocking với wait queue

```c
static DECLARE_WAIT_QUEUE_HEAD(rx_wq);

static ssize_t mydev_read(struct file *f, char __user *buf, size_t len, loff_t *off)
{
    struct sample s;
    if (wait_event_interruptible(rx_wq, fifo_has_data()))
        return -ERESTARTSYS;                 /* bị signal đánh thức */
    fifo_pop(&s);
    if (copy_to_user(buf, &s, min(len, sizeof s)))
        return -EFAULT;
    return min(len, sizeof s);
}

static irqreturn_t mydev_irq_thread(int irq, void *dev)
{
    fifo_push(read_sample_from_hw());
    wake_up_interruptible(&rx_wq);
    return IRQ_HANDLED;
}
```

```mermaid
sequenceDiagram
  participant App
  participant Drv as Driver (read)
  participant ISR as IRQ thread
  App->>Drv: read()
  Drv->>Drv: FIFO trống → ngủ trên wait queue
  ISR->>ISR: Phần cứng có dữ liệu
  ISR->>Drv: wake_up_interruptible()
  Drv->>App: copy_to_user(), trả về số byte
```

## poll(): để ứng dụng dùng chung event loop

```c
static __poll_t mydev_poll(struct file *f, poll_table *wait)
{
    poll_wait(f, &rx_wq, wait);
    return fifo_has_data() ? (EPOLLIN | EPOLLRDNORM) : 0;
}
```

Có `poll`, ứng dụng đưa file descriptor của driver vào `epoll` cùng với socket và timer — đúng mô hình [event loop đơn luồng](/posts/single-thread-event-loop/).

## Những quy tắc của kernel space

- **Không bao giờ truy cập con trỏ user trực tiếp.** Luôn dùng `copy_to_user`/`copy_from_user` và kiểm tra giá trị trả về.
- **Không ngủ khi giữ spinlock hoặc trong ngữ cảnh ngắt.** `kmalloc(GFP_KERNEL)`, `mutex_lock`, `copy_to_user` đều có thể ngủ.
- **Kiểm tra mọi tham số từ user** (độ dài, chỉ số, lệnh ioctl). Driver là biên giới bảo mật.
- **Dùng API `devm_*`** (`devm_kzalloc`, `devm_request_threaded_irq`, `devm_ioremap_resource`) để tài nguyên tự giải phóng khi driver bị gỡ.
- **Một bug trong driver là kernel panic** chứ không phải segfault. Test kỹ, bật `CONFIG_DEBUG_*`, KASAN khi phát triển.

## Khi nào không cần viết driver

- GPIO, I2C, SPI đơn giản: dùng `libgpiod`, `/dev/i2c-*`, `spidev` từ user space.
- Thiết bị cần MMIO nhưng không cần ngắt nhanh: UIO (Userspace I/O).
- Đã có framework phù hợp (IIO cho sensor, input cho nút bấm, LED, PWM): viết driver theo framework thay vì character device tự chế.

## Kết

Viết một character driver không khó; viết một driver **an toàn** đòi hỏi kỷ luật với ngữ cảnh thực thi, khoá và dữ liệu từ user. Bắt đầu nhỏ, dùng framework có sẵn khi có thể, và luôn tự hỏi: "nếu ứng dụng truyền vào giá trị tệ nhất có thể, chuyện gì xảy ra?"
