# 用 AI 编程工具接入 IMU

先用例程确认能读到 IMU 数据，再用 AI 编程工具打开项目和例程所在的目录。提供已验证的运行命令、设备配置和一条实际读数，并说明希望在哪里显示或保存数据。

## 准备项目文件

| 开发方式 | 下载与参考文件 |
| --- | --- |
| Python + TTL Adapter | [下载 Python SDK 与例程](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip)。保留 `scservo_sdk/`、`imu/read_slfp.py`、`imu/slfp_viewer.py` 和[单帧读取示例](integration.md) |
| RoboCore S3 | [网页读取说明](robocore-s3.md)和一条实际收到的 `T=751` 回复。让上位机复用主控的 JSON 接口 |
| Rust | [下载 Rust SDK 与例程](https://github.com/ftservo/FTServo_Rust/archive/refs/heads/master.zip)。保留 `Cargo.toml`、`src/`、`examples/common/` 和 `examples/imu/` |

项目中已有串口管理或界面代码时，指明相应文件。只提供开发所需的项目文件，去掉密钥和网络密码。

## 给云台加倾角显示

复制下方示例时，请替换设备名称，并附上实际串口、设备 ID、波特率和例程输出。

```text
我在做一个相机云台。请先看项目里的 FTServo_Python 和 imu/read_slfp.py，帮我把 TTL 6DOF IMU 的横滚角和俯仰角显示在现有界面上。串口和 ID 做成配置项。先只读数据，通信中断时显示“离线”，不要驱动舵机。改好后告诉我怎么运行、怎么验证。
```

如果项目还没有界面，可以先将主机时间、设备 ID、横滚角和俯仰角写入 CSV。读取失败时，请单独记录错误，避免重复写入上一帧。

## 同步记录 Microduck 的机身姿态和关节位置

```text
我的 Microduck 使用飞特 HD1910，外接 TTL 6DOF IMU 的 ID 是 1（请替换为实际 ID）。请先检查项目里负责舵机通信的代码，复用原来的串口和读取循环。参考 Python 的 imu/sync_read.py 或 Rust 的 examples/imu/sync_read.rs，先核对 HD1910 的反馈表。若缺少型号资料，请列出需要我提供的字段，别直接照搬 HLS 的换算。

先实现只读日志。同一轮记录轮次、主机接收时间、各设备 ID、机身四元数和关节位置。缺包时标记对应 ID，不用上一轮补齐。保留原来的运动控制逻辑，不自动启动运动。请给出模拟测试和实机检查步骤。
```

## 检查生成的代码

1. 对照[寄存器表](sync-read.md)和实际安装方向，检查四元数顺序、角度单位和各轴正负号。确认量程和比例系数后，再将原始计数换算为 g 或 °/s。
2. 固定主控，只转动外接 IMU，确认程序显示的姿态随外接模块变化。使用空闲 ID 模拟无响应，确认过期读数不会进入控制程序。
3. 要求 AI 列出修改文件、运行命令、已通过的测试和仍需实机确认的项目。先在静止状态检查读数，再决定是否启用控制。
