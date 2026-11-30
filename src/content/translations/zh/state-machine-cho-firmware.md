---
title: '固件中的状态机：从 switch-case 到层次状态机'
description: '为什么设备逻辑应该用状态机来写，用 C 实现的三种方式，如何处理超时和非法事件，以及什么时候需要嵌套状态。'
---

洗衣机、卷帘门、连接 Wi-Fi 的设备，本质都一样：对事件做出反应，而反应取决于**当前状态**。用几十个布尔标志来写这些逻辑，是通往"设备做了不可能的事"这类 bug 的捷径。状态机把状态清清楚楚地呈现在代码里。

## 示例：IoT 设备的连接管理

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Connecting: 已有 Wi-Fi 配置
  Connecting --> Online: 已连接 broker
  Connecting --> Backoff: 失败
  Backoff --> Connecting: 等待时间结束
  Online --> Backoff: 连接断开
  Online --> Updating: 收到 OTA 命令
  Updating --> Online: 更新完成 / 失败
  Idle --> Provisioning: 长按按键 5 秒
  Online --> Provisioning: 长按按键 5 秒
  Provisioning --> Connecting: 收到新配置
```

只看图，整个团队（包括 QA 和文档编写者）都能看出：处于 `Updating` 时长按按键**不会**进入 `Provisioning`。这是一个设计决策，而不是意外。

## 方式一：嵌套的 switch-case

```c
void conn_handle(conn_t *c, event_t ev)
{
    switch (c->state) {
    case ST_IDLE:
        if (ev == EV_HAS_CONFIG) enter(c, ST_CONNECTING);
        break;
    case ST_CONNECTING:
        if (ev == EV_CONNECTED)      enter(c, ST_ONLINE);
        else if (ev == EV_FAILED)    enter(c, ST_BACKOFF);
        break;
    /* ... */
    }
}
```

状态少于 6–7 个时简单易读。`enter()` 是唯一改变状态的地方，负责执行**进入动作**（启动定时器、记日志）——便于追踪和调试。

## 方式二：状态转移表

```c
typedef struct { state_t from; event_t ev; state_t to; void (*action)(conn_t *); } transition_t;

static const transition_t table[] = {
    { ST_IDLE,       EV_HAS_CONFIG, ST_CONNECTING, start_connect },
    { ST_CONNECTING, EV_CONNECTED,  ST_ONLINE,     on_online     },
    { ST_CONNECTING, EV_FAILED,     ST_BACKOFF,    start_backoff },
    { ST_BACKOFF,    EV_TIMEOUT,    ST_CONNECTING, start_connect },
};
```

数据与逻辑分离：可以从状态图生成转移表，自动检查"每个（状态，事件）组合都有处理"，还可以从表本身打印出状态图。

## 方式三：每个状态一个函数

```c
typedef void (*state_fn)(conn_t *, event_t);
static void st_online(conn_t *c, event_t ev)
{
    switch (ev) {
    case EV_DISCONNECTED: transition(c, st_backoff); break;
    case EV_OTA_REQUEST:  transition(c, st_updating); break;
    default: break;
    }
}
```

最灵活，也是**层次状态机**（HSM）的基础。

## 什么时候需要嵌套状态

如果多个状态以相同方式处理同一个事件（例如除了更新中以外，所有状态下"长按 5 秒 → 进入配网"），HSM 允许把这个处理放在**父状态**里：

```mermaid
stateDiagram-v2
  state Operational {
    [*] --> Connecting
    Connecting --> Online
    Online --> Backoff
    Backoff --> Connecting
  }
  [*] --> Operational
  Operational --> Provisioning: 长按按键 5 秒
  Operational --> Updating: OTA 命令
  Updating --> Operational
  Provisioning --> Operational
```

子状态没有处理的事件会"冒泡"到父状态。QP/C、Zephyr SMF 等框架都原生支持这种模型。

## 我遵循的规则

- **只在一个地方改变状态**，并始终记录 `旧状态 → 新状态（事件）`。这条日志是现场调试最宝贵的工具。
- **超时也是事件：**由定时器向状态机投递 `EV_TIMEOUT`，而不是让代码在循环中等待。
- **非法事件要有意识地处理：**忽略、记录或断言——不能放任其产生随机行为。
- **处理函数中不阻塞：**处理函数快速执行并返回；耗时的工作先启动，再等待完成事件。
- **用事件序列做测试：**纯逻辑的状态机可以在 PC 上运行，为每一个状态转移编写单元测试。

## 结语

状态机不是什么高深技术，而是一种纪律：它迫使你列出所有状态、所有事件，并为每种组合做出明确决定。作为回报，你得到易读、易测的固件，那些"不可能发生"的 bug 也真的不会发生。
