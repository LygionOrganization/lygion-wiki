# Python 读取与姿态查看器

## 1. 先在电脑上试运行

在有图形界面的电脑上[安装 Python 3](../../../tutorials/install-python.md)。演示模式使用模拟数据，无需连接 IMU。任选一种方式获取飞特 Python SDK 和例程。

- **下载压缩包**。解压 [FTServo_Python ZIP](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip)，在同时包含 `imu/` 和 `scservo_sdk/` 的目录打开终端。只运行下面最后两行命令。
- **使用 Git**。在终端依次运行下面四行命令。

```bash
git clone --branch main https://github.com/ftservo/FTServo_Python.git
cd FTServo_Python
python -m pip install pyserial numpy matplotlib
python imu/slfp_viewer.py --demo
```

窗口标题中的 `[DEMO]` 表示程序正在生成模拟姿态。左侧是三维模型，右侧有角度曲线和四元数。关闭这个窗口后再连接实物。只运行下方的命令行读取脚本时，安装 `pyserial` 即可。

[![飞特 Python 查看器演示模式中的三维姿态、角度曲线和四元数](assets/viewer-demo.png)](assets/viewer-demo.png)

## 2. 接入 TTL Adapter

[![模块正面的三针接口与背面的 X、Y、Z 轴向标记](assets/board.webp){ width="520" loading="lazy" }](assets/board.webp)

接线前，按左图核对插座旁的标记。`−` 为地线，`+` 为电源正极，`S` 为 TTL 信号线。右图为模块背面，X、Y、Z 标记用于核对测量方向。

1. 断电后，用随附的 SH1.0-3P 转 5264-3P 线将一块 IMU 接到 [TTL Adapter (A)](../ttl-adapter-a/power-and-wiring.md)。核对电源、地线和信号线的位置。使用外部电源时，适配器的输入范围为 5–25.2 V DC，IMU 的工作电压为 5–28 V DC。
2. 用 USB 数据线连接适配器和电脑，确认模块已供电。[查找串口](../../../tutorials/find-serial-port.md)，记下端口名。如果不确定 ID，用 [FD 调试软件](../../../tutorials/fd-tool.md) 扫描并记下 ID 和波特率。扫描后关闭软件，释放串口。
3. 在 SDK 根目录运行下方命令。将 `COM7` 换成实际串口，Linux 下可用 `/dev/ttyUSB0` 等设备名。若已修改出厂设置，请一并替换 `--id` 和 `--baud` 后的数值。

```bash
python imu/slfp_viewer.py --port COM7 --id 1 --baud 1000000
```

连接成功后，窗口标题应显示串口和 ID。抬高模块一侧再放平，三维模型和对应的角度曲线应随之变化。

按 `z` 可将当前姿态设为零点。也可以在命令末尾添加 `--zero-on-start`，启动后让模块静置约 1 秒。归零只影响查看器显示。

## 3. 在程序里读数据

要在自己的程序里使用横滚角和俯仰角，可以直接[下载单帧读取示例](integration.md)，无需安装绘图库。

先关闭查看器，释放串口。下表中的脚本直接读取源码里的配置，不接受查看器的命令行参数。运行前请按实际串口、设备 ID 和波特率修改 `PortHandler(...)`、`IMU_ID` 和 `setBaudRate(...)`。新模块使用 `IMU_ID = 1`。

| 命令 | SDK 调用 | 观察什么 |
| --- | --- | --- |
| `python imu/read_slfp.py` | `readSlfp(id)` | QX、QY、QZ 原始字及解码值，另有计算出的 QW |
| `python imu/read_gyro.py` | `readGyro(id)` | 转动时观察 WX、WY、WZ，反向旋转时观察 signed 列 |
| `python imu/read_acc.py` | `readAcc(id)` | 改变放置方向，比较 AX、AY、AZ 的有符号计数 |
| `python imu/sync_read.py` | `GroupSyncRead` | 先配置舵机 ID，按[同步读说明](sync-read.md)分别解析各设备回包 |

脚本持续运行，按 Ctrl+C 退出。例程每轮目标间隔为 20 ms（50 Hz）。这是脚本主动控制的轮询间隔，另见[总线同步读实测频率](sync-read.md)。

模块支持 76800 bps，但当前飞特 Python SDK 的[串口配置列表](https://github.com/ftservo/FTServo_Python/blob/main/scservo_sdk/port_handler.py)未列入这一档。使用原版例程时，建议保留默认的 1 Mbps。

## 故障排查

| 现象 | 检查方法 |
| --- | --- |
| 模块静止，模型仍在转动 | 若标题中有 `[DEMO]`，关闭窗口，去掉 `--demo`，按第 2 节指定串口和 ID 重新运行 |
| 提示找不到 Python 模块 | 确认安装依赖和运行脚本使用同一个 Python 解释器。检查 SDK 根目录下是否同时存在 `imu/` 和 `scservo_sdk/` |
| 找不到串口或串口被占用 | 使用 USB 数据线重新连接，观察串口列表的变化。关闭 FD 调试软件和其他串口程序 |
| 读取超时 | 断电后只接一块 IMU，核对线序和供电。上电后用 FD 调试软件扫描，将扫描到的 ID 和波特率填入查看器命令 |

[用 AI 编程工具接入 IMU](ai-development.md)
