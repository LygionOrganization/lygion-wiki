# 把姿态读数接入 Python 项目

用 [Python 姿态查看器](python-quickstart.md)确认模块能正常响应后，可用 `ttl_pose.py` 读取一帧姿态。脚本输出四元数、横滚角和俯仰角，不修改设备参数，也不向舵机发送运动指令。

## 先读一帧

1. 如果已下载飞特 Python SDK，直接打开 SDK 根目录。也可以[下载 SDK 和例程（ZIP）](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip)，解压后找到包含 `imu/` 和 `scservo_sdk/` 的目录。
2. [下载 ttl_pose.py](assets/ttl_pose.py){ download="ttl_pose.py" }，将脚本保存在 SDK 根目录，与 `scservo_sdk/` 同级。关闭查看器和其他串口工具。
3. 在该目录打开终端，把 `COM7` 换成实际串口。新模块使用出厂 ID 1，改过 ID 的模块填写实际值。如果总线使用其他波特率，追加 `--baud` 和对应数值。

```bash
python -m pip install pyserial
python ttl_pose.py --port COM7 --id 1
```

读取成功后，终端显示一行 JSON，脚本随即释放串口。抬高模块一侧，再运行一次读取命令，检查 `roll_deg` 或 `pitch_deg` 是否变化。脚本只需安装 pyserial，无需安装绘图库。

| 字段 | 如何使用 |
| --- | --- |
| `id` | 对应总线上的 IMU，记录多块模块时保留此列 |
| `host_rx_ns` | 主机读完数据时的单调时钟，单位 ns。可算相邻两次读取的间隔，不代表芯片采样时间 |
| `quaternion_xyzw` | 归一化后的四元数。SDK 还原 W，脚本解码 X、Y、Z。若下游库要求 WXYZ，先调整顺序 |
| `roll_deg`、`pitch_deg` | 按 ZYX 顺序换算的横滚角和俯仰角，单位为度，坐标轴跟随模块安装方向 |

## 复用项目已打开的串口

把 `ttl_pose.py` 和 `scservo_sdk/` 放在项目可导入的位置。下例假定已有打开的飞特 SDK 串口对象 `port`。只创建一次 `reader`，在现有总线任务中调用 `update_display(实际 ID)`，把返回的字符串交给界面显示。

```python
from scservo_sdk.imu import imu as Imu
from ttl_pose import read_pose

# port is the project's open scservo_sdk.PortHandler
reader = Imu(port)

def update_display(device_id):
    try:
        pose = read_pose(reader, device_id)
    except (OSError, ValueError) as exc:
        return f"Offline: {exc}"
    return f"Roll {pose['roll_deg']:.1f}°   Pitch {pose['pitch_deg']:.1f}°"
```

由同一个任务依次处理串口请求，避免多个线程同时读取回复。为防止界面在等待回复时卡住，可在后台读取数据，再将结果交给界面线程。

如果已有舵机同步读循环，请将 IMU 的 ID 加入同步读请求，直接从[同一轮的回复](sync-read.md)中解析姿态。此时无需额外调用 `read_pose`。

## 验证显示和日志

| 测试 | 操作 | 预期结果 |
| --- | --- | --- |
| 安装方向 | 将模块放平，再分别抬高前端和右侧 | 界面的倾斜方向与实际动作一致。若方向不符，请检查坐标转换 |
| 设备无响应 | 暂时将读取目标改为一个空闲 ID，再恢复原 ID | 界面先显示离线，再恢复更新。日志中没有把上一帧当作新读数 |
| 多块 IMU | 在同一个 `reader` 上依次调用 `read_pose(reader, id_a)` 和 `read_pose(reader, id_b)`，只转动其中一块 | 对应 ID 的姿态随动作变化。两次调用按顺序执行，如需同一轮读取，请使用[同步读](sync-read.md) |

[用 AI 编程工具添加倾角显示或 CSV 日志](ai-development.md)
