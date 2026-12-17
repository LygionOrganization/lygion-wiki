# 同步读与寄存器

## 同一轮读取机身姿态和关节位置

飞特 HD、STS、HLS 系列 TTL 舵机支持与本模块同步读。例如，[Microduck](https://github.com/pollen-robotics/microduck) 可通过一条总线读取 IMU 的姿态和 HD1910 舵机的关节位置。

先按[接线说明](hardware.md)为各设备设置不同的 ID，并统一波特率。以下示例使用 IMU 1 和 HLS 舵机 10、11。请选择一种语言，按实际串口和设备 ID 修改示例。

| 开发环境 | 运行方法 |
| --- | --- |
| [Python](https://github.com/ftservo/FTServo_Python/blob/main/imu/sync_read.py) | 在 `imu/sync_read.py` 中设置串口、`IMU_ID = 1` 和 `SERVO_IDS = (10, 11)`，再运行 `python imu/sync_read.py`。只有一台舵机时，元组写作 `(10,)` |
| [Rust](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/sync_read.rs) | 在仓库根目录运行 `cargo run --example imu-sync_read -- COM7 1 10 11`。串口后的第一个 ID 对应 IMU，其余 ID 对应舵机 |

检查每轮输出。IMU 应返回四元数和角速度，舵机应返回位置等反馈。两个例程都按 HLS 寄存器表解析舵机数据。使用 HD1910 等其他型号时，请按对应型号的寄存器表解析。

同步读指令（`0x82`）要求每个设备从地址 **56** 开始返回 **15 字节**，各设备依次应答。这个地址段只覆盖 56–70。**加速度从地址 71 开始**，请用 `read_acc` 例程单独读取。

## 同步读频率

下表列出默认波特率 **1 Mbps** 下的同步读频率。设备数包括本轮请求中的全部 IMU 和舵机。通信测试中，丢包率低于 **0.03%**。

| 总线设备数 | 同步读频率 |
| --- | ---: |
| 5 台及以内 | 1100 Hz |
| 10 台 | 600 Hz |
| 15 台 | 420 Hz |
| 20 台 | 320 Hz |

同步读频率表示主控每秒完成的总线读取轮数。它与传感器的采样频率、程序的显示频率不同。飞特例程将轮询频率设为 50 Hz，连续两轮可能读到相同的值。

## 多块 IMU 共用一条总线

两个例程默认只识别一个 IMU ID。接入多块 IMU 时，请在程序中单独保存所有 IMU 的 ID，并按 ID 分别解析回复。将第二块 IMU 的 ID 填入舵机列表会导致程序把姿态数据误当作舵机反馈。

## IMU 反馈地址

依据 [Python SDK 寄存器定义](https://github.com/ftservo/FTServo_Python/blob/main/scservo_sdk/imu.py)，以下地址为十进制，双字节字段低字节在前。

| 字段 | X / Y / Z 起始地址 | 读取范围 | 解码 |
| --- | --- | --- | --- |
| 四元数 QX、QY、QZ | 56 / 58 / 60 | 56–61 | 每轴 binary16 半精度浮点数 |
| 角速度 WX、WY、WZ | 62 / 65 / 68 | 62–69 | 每轴 16 位，最高位表示方向 |
| 加速度 AX、AY、AZ | 71 / 74 / 77 | 71–78 | 每轴 16 位，最高位表示方向 |

SDK 以 `sqrt(max(0, 1 - x² - y² - z²))` 还原非负的 W。角速度和加速度各轴起始地址相隔 3 字节，每轴只取 2 字节。Python 使用 `scs_tohost(raw, 15)` 得到有符号计数。换算成 °/s 或 g 前需核对量程及比例系数。

## 量程设置

[飞特 Rust SDK](https://github.com/ftservo/FTServo_Rust/blob/master/src/imu.rs) 定义的量程档位如下。参数可通过 [FD 调试软件](../../../tutorials/fd-tool.md) 设置，掉电保存。

| 寄存器地址 | 参数 | 档位值与量程 |
| --- | --- | --- |
| 11 | 陀螺仪 | 0 → ±4000 °/s，1 → ±2000 °/s，2 → ±1000 °/s |
| 12 | 加速度计 | 0 → ±16 g，1 → ±8 g，2 → ±4 g，3 → ±2 g |

其他常用地址包括型号（3–4）、ID（5）、波特率（6）和写入锁（55）。

[查看 Microduck 同步读日志的开发示例](ai-development.md)
