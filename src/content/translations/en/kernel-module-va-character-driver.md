---
title: 'Writing your first kernel module: character devices, ioctl and poll'
description: 'From a hello-world module to a complete character driver: file_operations, copy_to_user, wait queues, poll, and the rules that set kernel space apart from user space.'
---

Most of the time, Embedded Linux developers use existing drivers. But when custom hardware needs a special interface — an FPGA on the bus, a peripheral that needs faster response than user space allows — you have to write a driver. A character device is the most natural starting point.

## How user space talks to a driver

```mermaid
flowchart TD
  subgraph US["User space"]
    APP["Application: open/read/write/ioctl/poll"]
  end
  subgraph KS["Kernel space"]
    VFS["VFS"]
    DRV["mydev driver: file_operations"]
    IRQ["ISR / threaded IRQ"]
  end
  HW["Hardware (MMIO registers, interrupts)"]
  APP -- "system call" --> VFS
  VFS --> DRV
  DRV <--> HW
  HW -- "interrupt" --> IRQ
  IRQ -- "wake the wait queue" --> DRV
```

## A minimal module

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

## A character device with misc device

`misc_register` is the simplest way to get a `/dev/mydev` file without managing major/minor numbers yourself:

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

In a real driver this registration lives in the platform driver's `probe()`, called when the kernel finds the matching node in the [device tree](/en/posts/device-tree-va-platform-driver/).

## Blocking read() with a wait queue

```c
static DECLARE_WAIT_QUEUE_HEAD(rx_wq);

static ssize_t mydev_read(struct file *f, char __user *buf, size_t len, loff_t *off)
{
    struct sample s;
    if (wait_event_interruptible(rx_wq, fifo_has_data()))
        return -ERESTARTSYS;                 /* woken by a signal */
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
  Drv->>Drv: FIFO empty → sleep on the wait queue
  ISR->>ISR: Hardware has data
  ISR->>Drv: wake_up_interruptible()
  Drv->>App: copy_to_user(), return the byte count
```

## poll(): so the application can share an event loop

```c
static __poll_t mydev_poll(struct file *f, poll_table *wait)
{
    poll_wait(f, &rx_wq, wait);
    return fifo_has_data() ? (EPOLLIN | EPOLLRDNORM) : 0;
}
```

With `poll`, the application can add the driver's file descriptor to `epoll` alongside sockets and timers — exactly the [single-threaded event loop](/en/posts/single-thread-event-loop/) model.

## The rules of kernel space

- **Never dereference a user pointer directly.** Always use `copy_to_user`/`copy_from_user` and check the return value.
- **Never sleep while holding a spinlock or in interrupt context.** `kmalloc(GFP_KERNEL)`, `mutex_lock` and `copy_to_user` can all sleep.
- **Validate every parameter from user space** (lengths, indexes, ioctl commands). A driver is a security boundary.
- **Use the `devm_*` APIs** (`devm_kzalloc`, `devm_request_threaded_irq`, `devm_ioremap_resource`) so resources are released automatically when the driver is removed.
- **A driver bug is a kernel panic**, not a segfault. Test thoroughly and enable `CONFIG_DEBUG_*` and KASAN during development.

## When you do not need a driver

- Simple GPIO, I2C, SPI: use `libgpiod`, `/dev/i2c-*` and `spidev` from user space.
- Devices that need MMIO but no fast interrupts: UIO (Userspace I/O).
- A suitable framework already exists (IIO for sensors, input for buttons, LED, PWM): write the driver for that framework instead of a home-made character device.

## Wrapping up

Writing a character driver is not hard; writing a **safe** one takes discipline about execution context, locking and data from user space. Start small, use existing frameworks where you can, and always ask yourself: "if the application passes the worst possible value, what happens?"
