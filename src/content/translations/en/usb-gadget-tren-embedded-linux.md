---
title: 'USB gadgets on Embedded Linux: serial, network and mass storage over one cable'
description: 'Turning a Linux board into a USB device with configfs: CDC-ACM for the console, ECM/RNDIS for networking, MSC for updates — and common enumeration problems.'
---

A USB OTG port on a Linux board can do more than you might think. With a single cable, the device can appear on a PC as a **serial port** (debug console), a **network card** (SSH, file transfer) and a **disk** (copying firmware) — all at once. It is an extremely handy tool for development, servicing and even product features.

## A few USB concepts as a refresher

- The **host** (the PC) always takes the initiative; the **device** (your board) only answers.
- When plugged in, the host performs **enumeration**: it reads the device descriptor, configuration descriptor, interfaces, endpoints and strings.
- Each **function** (serial, network, storage) is one or more interfaces with their own endpoints.
- Several functions on one device = a **composite device**.

On Linux, the device side is called a **gadget**. The hardware is a UDC (USB Device Controller), for example `dwc2`, `dwc3`, `musb`. The OTG port must be configured as `peripheral` or `otg` in the device tree (`dr_mode`).

```mermaid
flowchart TD
  DEV["USB device"] --> CFG["Configuration"]
  CFG --> IF1["Interface 0: CDC ACM (serial)"]
  CFG --> IF2["Interfaces 1-2: RNDIS / ECM (network)"]
  CFG --> IF3["Interface 3: Mass storage"]
  IF1 --> EP1["Endpoints IN / OUT / interrupt"]
  IF3 --> EP3["Endpoints bulk IN / OUT"]
```


## configfs: the modern way to create a gadget

Old modules such as `g_serial` and `g_ether` only provide a fixed function. **configfs** (`libcomposite`) lets you combine functions freely from user space.

```bash
#!/bin/sh
set -e
modprobe libcomposite
G=/sys/kernel/config/usb_gadget/g1
mkdir -p $G && cd $G

echo 0x1d6b > idVendor          # Linux Foundation (for experiments only)
echo 0x0104 > idProduct         # Multifunction Composite Gadget
echo 0x0100 > bcdDevice
echo 0x0200 > bcdUSB

mkdir -p strings/0x409
echo "SN0001"     > strings/0x409/serialnumber
echo "MyCompany"  > strings/0x409/manufacturer
echo "Dev Board"  > strings/0x409/product

mkdir -p configs/c.1/strings/0x409
echo "ACM+ECM" > configs/c.1/strings/0x409/configuration
echo 250 > configs/c.1/MaxPower

# Function 1: serial
mkdir -p functions/acm.usb0
ln -s functions/acm.usb0 configs/c.1/

# Function 2: network
mkdir -p functions/ecm.usb0
echo "02:00:00:00:00:01" > functions/ecm.usb0/host_addr
echo "02:00:00:00:00:02" > functions/ecm.usb0/dev_addr
ln -s functions/ecm.usb0 configs/c.1/

# Bind to the UDC -> enumeration starts
ls /sys/class/udc > UDC
```

Then on the board:

```bash
# console over USB
systemctl start serial-getty@ttyGS0
# network over USB
ip addr add 192.168.7.2/24 dev usb0 && ip link set usb0 up
```

The PC will see `/dev/ttyACM0` and a new network interface. To remove the gadget: `echo "" > UDC`, delete the symlinks, then remove the directories in reverse order.

> For a real product, you must use **your company's VID/PID** — not the Linux Foundation's VID.

```mermaid
flowchart LR
  A["mkdir the gadget in configfs"] --> B["Write idVendor, idProduct, strings"]
  B --> C["Create functions: acm.usb0, ecm.usb0"]
  C --> D["Create config c.1, link the functions"]
  D --> E["Write the UDC name into the UDC file"]
  E --> F["The host detects the device"]
```


## Which function?

| Function | Seen on the PC as | Notes |
|---|---|---|
| `acm` | Serial port | No driver needed on Linux/macOS/Windows 10+ |
| `ecm` | Network card | Good on Linux/macOS; Windows needs a driver |
| `ncm` | Network card | Better performance than ECM; built into Windows 11 |
| `rndis` | Network card | For older Windows; needs an extra OS descriptor |
| `mass_storage` | Disk | Points at an image file or a block device |
| `hid` | Keyboard/mouse | Needs a report descriptor |
| `ffs` (FunctionFS) | Anything | Write your own function in user space |

## Mass storage: be careful with data

```bash
mkdir -p functions/mass_storage.usb0
echo /data/share.img > functions/mass_storage.usb0/lun.0/file
echo 1 > functions/mass_storage.usb0/lun.0/removable
```

While the PC has the image mounted, **the board must not mount the same image** for writing — two sides writing one filesystem is the fastest way to corrupt data. Design the process: the board unmounts → exposes it to the PC → the PC ejects → the board mounts it again and processes it.

## Common problems

- **The PC sees nothing**: no UDC (`ls /sys/class/udc` is empty) → check `dr_mode` in the device tree and the controller driver; or the cable only has charging wires.
- **Device descriptor request failed** (on the PC): weak power, poor signals, or the board resetting during enumeration.
- **Windows detects it but reports a driver error**: use RNDIS or NCM for networking; composite devices may need an IAD (configfs handles it for most functions).
- **Low speed**: check whether the link comes up at High Speed (`dmesg` on the PC); USB 2.0 Full Speed is only 12 Mbit/s.

## Real-world uses

- **Development**: console + SSH over one cable, no UART adapter needed.
- **Factory**: connect the test jig over USB to program serial numbers and run end-of-line tests.
- **Servicing**: technicians pull logs over USB when the device has lost its network.
- **Offline updates**: users copy a firmware file onto the device's "disk".

USB has a reputation for complexity, but with configfs the kernel handles most of it. What you need to grasp is the descriptor/function model — and always remember who is the host and who is the device.
