# 把姿态读数接入 Python 项目

[查看器](python-quickstart.md)能跟着模块转动后，下一步就可以把读数送到自己的显示界面、日志或控制程序。下面的示例只读取姿态，不改设备参数，也不向舵机发运动指令。

## 先读一帧

1. 已有飞特 Python 仓库可直接复用。否则[下载 SDK 和例程（ZIP）](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip)，解压后找到包含 `imu/` 和 `scservo_sdk/` 的目录。
2. [下载 ttl_pose.py](assets/ttl_pose.py){ download="ttl_pose.py" }，放到这个目录，和 `scservo_sdk/` 同级。关闭查看器和其他串口工具。
3. 在该目录打开终端，把 `COM7` 换成实际串口。新模块使用出厂 ID 1，改过 ID 的模块填写实际值。如果总线使用其他波特率，追加 `--baud` 和对应数值。

```bash
python -m pip install pyserial
python ttl_pose.py --port COM7 --id 1
```

成功时，程序打印一行 JSON，随后释放串口。将模块一侧抬高，再运行一次，比较两次结果。这个脚本只需要 pyserial，不依赖绘图库。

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

同一串口的请求交给同一个任务顺序处理，避免两个线程抢读回包。读操作可能等到超时，图形界面可在后台任务读取并将结果交给界面线程。已有舵机同步读循环时，直接从[同一轮回包](sync-read.md)解析姿态，避免额外调用一次 `read_pose`。

## 接入后怎么验证

- **方向**。先放平，再分别抬高前端和右侧。核对应用里的方向与安装方向，必要时转换到机身坐标系。
- **断线**。用一个确认空闲的 ID 做读取测试。界面应显示读数不可用，日志不应把上一帧当新数据。恢复原 ID 后再检查一次。
- **多块 IMU**。在同一个 `reader` 上分别调用 `read_pose(reader, id_a)` 和 `read_pose(reader, id_b)`，只转动其中一块，核对对应 ID。两次调用为顺序读取。

准备给项目加曲线、CSV 日志或多设备反馈时，可将[集成任务说明](ai-development.md)交给 AI 编程工具。
