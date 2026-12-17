# 同步读与寄存器

## 一条指令读取两类设备

飞特的 [Python](https://github.com/ftservo/FTServo_Python/blob/main/imu/sync_read.py) · [Rust](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/sync_read.rs) 例程用一条同步读指令（`0x82`），要求每个 ID 从地址 **56** 返回 **15 字节**。各设备依次应答，程序按 ID 解析数据。

1. 先验证单块 IMU，出厂 ID 为 1。舵机与 IMU 的 ID 必须互不重复，波特率相同。
2. Python 在 `imu/sync_read.py` 中设置串口、`IMU_ID = 1` 和 `SERVO_IDS = (10, 11)`，改成实际 ID 后执行 `python imu/sync_read.py`。只有一台舵机时写成 `(10,)`。
3. Rust 在项目根目录运行 `cargo run --example imu-sync_read -- COM7 1 10 11`。第一个 ID 对应 IMU，其余是 HLS 舵机。
4. 检查同一轮里每个 ID 都有有效回复。IMU 行包含四元数、角速度，舵机行包含位置等反馈。**加速度从地址 71 开始，需另读**。使用 `read_acc` 例程即可。

## 同步读频率

默认波特率为 **1 Mbps**。下表按同一轮请求中的设备总数列出实测频率，通信测试中丢包率低于 **0.03%**。

| 总线设备数 | 同步读频率 |
| --- | ---: |
| 5 台及以内 | 1190 Hz |
| 10 台 | 641 Hz |
| 15 台 | 437.6 Hz |
| 20 台 | 332.2 Hz |

这里统计的是主控每秒完成的同步读轮数。飞特例程为了方便观察输出，将循环设为 50 Hz。每一轮读取的寄存器值可能与上一轮相同。

## 舵机和多块 IMU 共线

飞特 HD、STS、HLS 系列 TTL 舵机均支持与本模块同步读。使用 HD1910 的 [Microduck](https://github.com/pollen-robotics/microduck) 可在同一轮读取机身姿态和关节位置。上面两个例程按 HLS 寄存器解析舵机反馈，其他型号请按各自的反馈表解析。

两个例程都只识别一个 IMU ID。增加第二块时，用 ID 集合区分传感器与舵机，对每块 IMU 单独解码。直接把第二块的 ID 加到舵机列表会误读数据。

## IMU 反馈地址

依据 [Python SDK 寄存器定义](https://github.com/ftservo/FTServo_Python/blob/main/scservo_sdk/imu.py)，以下地址为十进制，双字节字段低字节在前。

| 字段 | X / Y / Z 起始地址 | 读取范围 | 解码 |
| --- | --- | --- | --- |
| 四元数 QX、QY、QZ | 56 / 58 / 60 | 56–61 | 每轴 binary16 半精度浮点数 |
| 角速度 WX、WY、WZ | 62 / 65 / 68 | 62–69 | 每轴 16 位，最高位表示方向 |
| 加速度 AX、AY、AZ | 71 / 74 / 77 | 71–78 | 每轴 16 位，最高位表示方向 |

SDK 以 `sqrt(max(0, 1 - x² - y² - z²))` 还原非负的 W。角速度和加速度各轴起始地址相隔 3 字节，每轴只取 2 字节。Python 使用 `scs_tohost(raw, 15)` 得到有符号计数。换算成 °/s 或 g 前需核对量程及比例系数。

## 量程设置

[飞特 Rust SDK](https://github.com/ftservo/FTServo_Rust/blob/master/src/imu.rs) 定义的量程档位如下。参数可通过 [FD 软件](../../../tutorials/fd-tool.md) 设置，掉电保存。

| 寄存器地址 | 参数 | 档位值与量程 |
| --- | --- | --- |
| 11 | 陀螺仪 | 0 → ±4000 °/s，1 → ±2000 °/s，2 → ±1000 °/s |
| 12 | 加速度计 | 0 → ±16 g，1 → ±8 g，2 → ±4 g，3 → ±2 g |

其他常用地址包括型号（3–4）、ID（5）、波特率（6）和写入锁（55）。

继续开发 · [用 AI 辅助开发](ai-development.md)
