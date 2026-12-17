# TTL 6DOF IMU

想先看姿态？用电脑和 [TTL Adapter (A)](../ttl-adapter-a/index.md) 就能读这块 14 × 14 mm 的六轴 IMU，不需要舵机或机器人主控。装好 Python 依赖后，运行查看器，转动模块就能看见三维模型和角度曲线跟着变化。

[用 Python 打开姿态查看器](python-quickstart.md){ .md-button .md-button--primary }
[接入自己的程序](integration.md){ .md-button }

[![飞特 Python 查看器演示模式中的三维姿态、角度曲线和四元数](assets/viewer-demo.png)](assets/viewer-demo.png)

上图截自飞特例程的 `--demo` 模式，显示的是模拟数据。接入实物后，去掉这个参数，指定串口和设备 ID。

## 选择接入方式

| 手头的设备或项目 | 从这里开始 |
| --- | --- |
| 电脑和 TTL Adapter | [Python 读取姿态、加速度和角速度](python-quickstart.md) |
| 给自己的程序加倾角显示或 CSV 记录 | [接入自己的程序](integration.md) · [用 AI 辅助开发](ai-development.md) |
| 已有 RoboCore S3 | [用手机或电脑浏览器查看外接 IMU](robocore-s3.md) |
| Rust 项目 | [通过 Cargo 运行四个例程](rust.md) |
| 舵机和 IMU 共线 | [同步读频率与寄存器](sync-read.md) |

## 首次接线

出厂 **ID 1，波特率 1 Mbps**。先单独连接 IMU。若总线上已有 ID 1 的舵机，先用 [FD 调试软件](../../../tutorials/fd-tool.md) 将 IMU 改为未占用的 ID，重新扫描确认后再并入总线。各设备 ID 唯一，波特率一致。用 FD 设置的参数掉电保存。

模块供电为 **5–28 V DC**，TTL 信号电平为 **3.3 V**。断电后核对插头线序及供电、地线、信号标识。共用电源时，电压须同时满足各设备要求。参见[供电与接线](../../../tutorials/power-and-wiring-basics.md)。

## 硬件与安装

| 项目 | 参数 |
| --- | --- |
| 芯片 | LSM6DSV16XTR |
| 尺寸与重量 | 14 × 14 mm，含接头高 5.2 mm，裸板重 0.7 g |
| 定位孔 | 孔距 10 × 10 mm，孔径 2 mm |
| 工作电流 | 小于 10 mA |
| 模块接口 | SH1.0-3P |
| 随附线材 | SH1.0-3P 转 5264-3P、SH1.0-3P 转 AMP2.0-3P，各 1 条，每条 200 mm |

## 配置与输出

| 项目 | 参数 |
| --- | --- |
| 设备 ID | 0–253，出厂为 1 |
| 波特率（bps） | 1000000（默认）、500000、250000、128000、115200、76800、57600、38400 |
| 总线 | 可与灵影 TTL 设备和多块 IMU 共线，支持与飞特 HD、STS、HLS 系列 TTL 舵机[同步读](sync-read.md) |
| 加速度计量程 | ±2、±4、±8、±16 g |
| 陀螺仪量程 | ±1000、±2000、±4000 °/s |
| 数据 | 三轴加速度、三轴角速度每轴 16 位。模块输出四元数 X、Y、Z，SDK 还原 W |

量程档位见[飞特 Rust SDK 寄存器定义](https://github.com/ftservo/FTServo_Rust/blob/master/src/imu.rs)。程序读取的是原始计数，换算前请核对当前量程和比例系数。

## 读数怎么用

判断机身倾斜可以先看横滚和俯仰。要观察转动快慢，读取陀螺仪。六轴 IMU 的相对航向会随时间漂移，不能当作绝对罗盘方向。比较两处运动时，为两块 IMU 分配不同 ID，并使安装轴向一致，或先在程序中转换坐标系。
