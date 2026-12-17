# TTL 6DOF IMU 安装与接线

[下载 STEP 模型](assets/TTL_6DOF_IMU.step){ .md-button .md-button--primary download="TTL_6DOF_IMU.step" }
[查看尺寸原图](assets/dimensions.webp){ .md-button }

## 确认安装尺寸和方向

板尺寸为 **14 × 14 mm**，含接头总高度为 **5.2 mm**。四个定位孔的直径均为 **2 mm**，横向和纵向中心距均为 **10 mm**。设计支架时，请为插头和线缆留出空间。

[![TTL 6DOF IMU 正反面尺寸和定位孔间距](assets/dimensions.webp)](assets/dimensions.webp)

按背面的 X、Y、Z 丝印核对测量方向。比较两处的姿态时，尽量让两块模块的轴向一致。安装方向不同时，先在程序中将读数转换到同一坐标系。

## 选择转接线

将 SH1.0-3P 端接到 IMU，另一端按下表选择。两条线均随模块提供，每条长 200 mm。

| 另一端的接头 | 连接示例 |
| --- | --- |
| 5264-3P | [TTL Adapter (A)](../ttl-adapter-a/power-and-wiring.md)、飞特 STS3215 |
| AMP2.0-3P | 飞特 HD1910 |

[![TTL 6DOF IMU 和两条随附转接线](assets/kit.webp){ width="500" loading="lazy" }](assets/kit.webp)

## 接入已有的 TTL 总线

!!! warning "先核对供电电压"
    IMU 的工作电压为 **5–28 V DC**，TTL 信号电平为 **3.3 V**。共用电源时，供电电压必须符合总线上每台设备的要求。详见[供电与接线基础](../../../tutorials/power-and-wiring-basics.md)。

1. 断电后将 IMU 单独接到适配器。核对线序后上电，用 [FD 调试软件](../../../tutorials/fd-tool.md) 扫描。新模块在 1 Mbps 下应显示 ID 1。
2. 如果 IMU 的 ID 与总线上其他设备重复，请改为空闲 ID。将波特率设为与总线一致。按设定的波特率重新扫描，确认能找到该 ID。参数断电后保留。
3. 断电后将 IMU 接入舵机总线，再上电扫描。确认列表中同时显示 IMU 和舵机的 ID，且各设备的 ID 互不重复。
4. 关闭 FD 调试软件，运行[同步读例程](sync-read.md)。检查同一轮中是否收到了 IMU 的四元数和舵机的位置反馈。

下图分别为 Microduck 整机和机身接线特写。IMU 通过 AMP2.0-3P 转接线连接到 HD1910 舵机。点击图片可查看原图。

[![Microduck 双足机器人](assets/microduck.webp){ width="230" loading="lazy" }](assets/microduck.webp)
[![Microduck 上的 TTL 6DOF IMU 与 HD1910 舵机共用总线](assets/duck-bus.webp){ width="332" loading="lazy" }](assets/duck-bus.webp)
