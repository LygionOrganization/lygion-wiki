# Python 读取与姿态查看器

## 1. 先在电脑上试运行

准备带图形桌面的 Python 3 环境。下载完整的 [FTServo_Python ZIP](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip) 仓库，保留并列的 `imu/` 和 `scservo_sdk/`。使用 Git 时可直接执行下面的命令。若已下载 ZIP，解压后在含这两个目录的文件夹打开终端，从第三行开始。

```bash
git clone --branch main https://github.com/ftservo/FTServo_Python.git
cd FTServo_Python
python -m pip install pyserial numpy matplotlib
python imu/slfp_viewer.py --demo
```

窗口标题中的 `[DEMO]` 表示程序正在生成模拟姿态。左侧是三维模型，右侧有角度曲线和四元数。关闭这个窗口后再连接实物。只运行下方的命令行读取脚本时，安装 `pyserial` 即可。

## 2. 接入 TTL Adapter

1. 断电后，将 IMU 接到 [TTL Adapter (A) 的 TTL 总线端](../ttl-adapter-a/power-and-wiring.md)，通过 USB 数据线连接电脑。使用随附的 SH1.0-3P 转 5264-3P 线。第一次只接一块 IMU，电源电压须同时满足适配器和 IMU 的要求。
2. [找到串口](../../../tutorials/find-serial-port.md)，确认波特率和 ID。若不清楚 ID，可用 [FD 工具](../../../tutorials/fd-tool.md) 扫描。关闭占用串口的程序。
3. 在同一目录执行下方命令。把 `COM7` 换成实际串口，Linux 下如 `/dev/ttyUSB0`。出厂 ID 为 1。若已修改 ID，请把 `--id 1` 换成实际值。

```bash
python imu/slfp_viewer.py --port COM7 --id 1 --baud 1000000
```

现在窗口标题应显示串口和 ID。拿起 IMU，先抬高一侧，再放平。观察模型和横滚、俯仰曲线是否随动作变化。按 `z` 以当前姿态为参考，或在命令末尾加 `--zero-on-start`，启动后静置约 1 秒。这个参考只影响查看器显示。

## 3. 在程序里读数据

要在自己的程序里使用横滚角和俯仰角，可以直接[下载单帧读取示例](integration.md)，无需安装绘图库。

先退出查看器。使用出厂设置时，把脚本里的 `IMU_ID` 改成 `1`。以下脚本直接使用源码中的 `PortHandler(...)`、`IMU_ID` 和 `setBaudRate(...)`，按实际设备修改后再运行。它们不解析查看器的命令行参数。

| 命令 | SDK 调用 | 观察什么 |
| --- | --- | --- |
| `python imu/read_slfp.py` | `readSlfp(id)` | QX、QY、QZ 原始字及解码值，另有计算出的 QW |
| `python imu/read_gyro.py` | `readGyro(id)` | 转动时观察 WX、WY、WZ，反向旋转时观察 signed 列 |
| `python imu/read_acc.py` | `readAcc(id)` | 改变放置方向，比较 AX、AY、AZ 的有符号计数 |
| `python imu/sync_read.py` | `GroupSyncRead` | 先配置舵机 ID，按[同步读说明](sync-read.md)分别解析各设备回包 |

脚本持续运行，按 Ctrl+C 退出。例程每轮目标间隔为 20 ms（50 Hz）。这是脚本主动控制的轮询间隔，另见[总线同步读实测频率](sync-read.md)。

模块支持 76800 bps，但当前飞特 Python SDK 的[串口配置列表](https://github.com/ftservo/FTServo_Python/blob/main/scservo_sdk/port_handler.py)未列入这一档。使用原版例程时，建议保留默认的 1 Mbps。

## 看不到变化时

- 窗口一直自己转动，先检查标题里是否还有 `[DEMO]`。
- 提示缺少模块，确认安装依赖和启动脚本使用同一个 Python 解释器，且本地 SDK 目录完整。
- 找不到串口或读超时，核对 USB 数据线、端口占用、供电、线序、ID 和波特率。单独读取正常后再接其他设备。

继续开发 · [用 AI 辅助开发](ai-development.md)
