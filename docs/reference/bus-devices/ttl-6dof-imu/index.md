# TTL 6DOF IMU

TTL 6DOF IMU 是一款六轴惯性测量单元，可输出姿态四元数、三轴加速度和三轴角速度。将它与飞特 HD、STS 或 HLS 系列 TTL 舵机接在同一条总线上，一次同步读就能获得机身姿态和关节位置。

[用 Python 查看姿态](python-quickstart.md){ .md-button .md-button--primary }
[下载 STEP 模型](assets/TTL_6DOF_IMU.step){ .md-button download="TTL_6DOF_IMU.step" }
[安装尺寸与接线](hardware.md){ .md-button }

[![TTL 6DOF IMU 正面的三针接口和四个定位孔](assets/hero.webp){ width="360" }](assets/hero.webp)

## 首次使用

准备一台电脑、一个 [TTL Adapter (A)](../ttl-adapter-a/index.md)、一条 USB 数据线和随附的 5264-3P 转接线。单独测试 IMU 时无需连接舵机。接线前请断电，核对电源、地线和信号线的位置。

1. 按[接线说明](hardware.md)连接一块 IMU，再接通电源。在电脑上[查找串口](../../../tutorials/find-serial-port.md)，记下适配器的端口名。
2. 使用出厂 **ID 1、波特率 1 Mbps** 启动 [Python 姿态查看器](python-quickstart.md)。连接成功后，窗口标题会显示串口和设备 ID。
3. 抬高模块一侧再放平。三维模型应随模块转动，横滚角或俯仰角曲线也会变化。

六轴 IMU 的航向角是相对值，会随时间漂移。按 `z` 可将当前姿态设为查看器的零点，无法据此确定正北方向。

## 选择开发方式

| 任务 | 使用指南 |
| --- | --- |
| 用 Python 读取一帧姿态，显示倾角或记录数据 | [接入 Python 项目](integration.md) |
| 在手机或电脑上查看 RoboCore S3 外接模块的姿态 | [RoboCore S3 网页显示](robocore-s3.md) |
| 用 Rust 读取姿态、角速度和加速度 | [运行 Rust 例程](rust.md) |
| 同一轮读取 IMU 和舵机，或连接多块 IMU | [同步读频率与寄存器](sync-read.md) |
| 用 AI 编程工具给现有项目添加姿态显示或日志 | [准备示例文件并验证读数](ai-development.md) |

## 硬件参数

| 项目 | 参数 |
| --- | --- |
| 芯片 | LSM6DSV16XTR |
| 板尺寸 | 14 × 14 mm，含接头总高度 5.2 mm |
| 裸板重量 | 0.7 g |
| 定位孔 | 4 个，孔径 2 mm，中心距 10 × 10 mm |
| 工作电压 | 5–28 V DC |
| TTL 信号电平 | 3.3 V |
| 工作电流 | 小于 10 mA |
| 模块接口 | SH1.0-3P |
| [随附转接线](hardware.md) | SH1.0-3P 转 5264-3P、SH1.0-3P 转 AMP2.0-3P，各 1 条，每条 200 mm |

## 配置与输出

| 项目 | 参数 |
| --- | --- |
| 设备 ID | 0–253，出厂为 1 |
| 参数设置 | 通过 [FD 调试软件](../../../tutorials/fd-tool.md) 设置，断电后保留 |
| 波特率（bps） | 1000000（默认）、500000、250000、128000、115200、76800、57600、38400 |
| 总线 | 可与灵影 TTL 设备和多块 IMU 共线，支持与飞特 HD、STS、HLS 系列 TTL 舵机[同步读](sync-read.md) |
| 加速度计量程 | ±2、±4、±8、±16 g |
| 陀螺仪量程 | ±1000、±2000、±4000 °/s |
| 加速度与角速度 | 每轴 16 位原始计数 |
| 姿态四元数 | 模块输出 X、Y、Z，SDK 还原 W |

量程档位见[飞特 Rust SDK 寄存器定义](https://github.com/ftservo/FTServo_Rust/blob/master/src/imu.rs)。程序读取的是原始计数，换算前请核对当前量程和比例系数。
