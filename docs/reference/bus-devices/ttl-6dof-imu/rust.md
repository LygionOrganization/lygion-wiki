# Rust 读取 IMU

安装 Rust 1.85 或更新版本及 Cargo。参照 [TTL Adapter 接线说明](../ttl-adapter-a/power-and-wiring.md)接入 IMU，退出其他串口程序。以下命令使用飞特 [FTServo_Rust](https://github.com/ftservo/FTServo_Rust/tree/master/examples/imu) 的默认串口功能。

## 读取姿态

```bash
git clone --branch master https://github.com/ftservo/FTServo_Rust.git
cd FTServo_Rust
cargo run --example imu-read_slfp -- COM7 1
```

`--` 之后依次是串口和 IMU ID（出厂为 1）。Linux 用户可把 `COM7` 换成 `/dev/ttyUSB0`。示例默认使用 1000000 bps、8N1，若设备使用其他波特率，将环境变量 `FTSERVO_BAUD` 设为对应的十进制值。看到四元数后转动模块，比较前后读数。按 Ctrl+C 释放串口再运行下一条命令。

## 切换读取内容

| 在仓库根目录运行 | 返回内容 |
| --- | --- |
| `cargo run --example imu-read_gyro -- COM7 1` | 三轴角速度的原始字和有符号计数 |
| `cargo run --example imu-read_acc -- COM7 1` | 三轴加速度的原始字和有符号计数 |
| `cargo run --example imu-sync_read -- COM7 1 10 11` | IMU 1 的四元数和角速度，以及 HLS 舵机 10、11 的反馈 |

最后一个例程把第一个 ID 当作 IMU，后面的 ID 都当作 HLS 舵机。只接一台舵机就只填一个舵机 ID。若报 `no response`，先对照缺失的 ID 检查接线和波特率。若提示 `device error`，查看该设备的状态。循环中的 `failures` 混合了不同类型的错误，计算丢包率时需单独记录应收包数和缺失包数。

## 集成到自己的项目

从 [read_slfp.rs](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/read_slfp.rs) 的 `Imu::new` 和 `read_quaternion` 开始。读取多个设备时参考 [sync_read.rs](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/sync_read.rs) 的 `sync_read_decoded`，按 ID 取出本轮有效数据，缺失时不要沿用上一轮的值。详见[寄存器与同步读](sync-read.md)。

继续开发 · [用 AI 辅助开发](ai-development.md)
