# Rust 读取 IMU

安装 Rust 1.85 或更新版本及 Cargo。参照 [TTL Adapter 接线说明](../ttl-adapter-a/power-and-wiring.md)接入 IMU，退出其他串口程序。以下命令使用飞特 [FTServo_Rust](https://github.com/ftservo/FTServo_Rust/tree/master/examples/imu) 的默认串口功能。

## 读取姿态

执行前，将 `COM7` 换成实际串口，将 `1` 换成 IMU 的 ID（出厂为 1）。Linux 下的串口名称示例为 `/dev/ttyUSB0`。

例程默认使用 1000000 bps、8N1。若已修改波特率，请将环境变量 `FTSERVO_BAUD` 设为对应的十进制值。

```bash
git clone --branch master https://github.com/ftservo/FTServo_Rust.git
cd FTServo_Rust
cargo run --example imu-read_slfp -- COM7 1
```

终端应持续输出四元数。转动模块，确认数值随姿态变化。按 Ctrl+C 停止读取并释放串口，再运行其他例程。

## 切换读取内容

| 在仓库根目录运行 | 返回内容 |
| --- | --- |
| `cargo run --example imu-read_gyro -- COM7 1` | 三轴角速度的原始字和有符号计数 |
| `cargo run --example imu-read_acc -- COM7 1` | 三轴加速度的原始字和有符号计数 |
| `cargo run --example imu-sync_read -- COM7 1 10 11` | IMU 1 的四元数和角速度，以及 HLS 舵机 10、11 的反馈 |

同步读例程将第一个 ID 识别为 IMU，其余 ID 识别为 HLS 舵机。只有一台舵机时，只需在 IMU ID 后填写一个舵机 ID。

## 排查读取错误

| 提示或现象 | 检查方法 |
| --- | --- |
| `no response` | 根据未响应的 ID 找到设备，检查接线和波特率，再单独读取该设备 |
| `device error` | 检查对应设备返回的错误状态，并按该型号的说明排查 |
| `failures` 增加 | 该计数包含多种错误。计算丢包率时，应分别统计应收包数和缺失包数 |

## 接入 Rust 项目

读取单块 IMU 时，参考 [read_slfp.rs](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/read_slfp.rs)，用 `Imu::new` 创建实例，再调用 `read_quaternion` 读取四元数。

读取多个设备时，参考 [sync_read.rs](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/sync_read.rs) 中的 `sync_read_decoded`。按 ID 取出本轮有效数据。某个设备未响应时，标记该 ID 缺失，避免沿用上一轮的值。

[同步读与寄存器](sync-read.md) · [用 AI 编程工具接入 IMU](ai-development.md)
