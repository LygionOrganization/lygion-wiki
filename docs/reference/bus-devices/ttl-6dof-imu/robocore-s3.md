# RoboCore S3 网页查看实时姿态

已有 RoboCore S3 时，可用 ESP32-S3 自带的 Web App 查看外接 IMU，无需再接 USB 转 TTL 适配器。用电脑直连 TTL Adapter 的方法见 [Python 查看器](python-quickstart.md)。

## 从浏览器打开外接 IMU

1. 按 [RoboCore S3 快速开始](../robocore-s3/quickstart.md)装好天线，断电连接一块 TTL 6DOF IMU。主控动力输出跟随输入电压，给模块供电前，确认总线电压在 5–28 V DC 范围内。
2. 连接主控热点，默认名称为 `Robot`，密码为 `12345678`。用浏览器访问 `http://192.168.4.1`。如果改过网络配置，使用当前地址。
3. 在“总线设备”里扫描 ID，确认主控和 IMU 的波特率一致。切换到 **TTL 6DOF IMU**，填入实际 ID（出厂为 1）。另一个“板载惯性传感器”页面显示主控上的 QMI8658A。
4. 点击“读取一次”，检查加速度、角速度及四元数。再点“开始实时显示”，固定主控，只转动外接模块，确认三维模型随模块转动。
5. “航向归零”把当前方向设为相对航向参考。离开页面或隐藏标签页会停止实时读取。若姿态冻结，请检查反馈状态和接线，恢复后再开始读取。

找不到 **TTL 6DOF IMU** 时，先确认[固件版本](../robocore-s3/firmware.md)包含[外接 IMU 页面](https://github.com/LygionOrganization/robocore_s3/blob/main/web/index.html)。

## 读取一帧 JSON

暂停实时显示，在“JSON 调试”中发送下例，使用出厂 ID 1。若已改过 ID，请填入实际值。

```json
{"T":751,"id":1}
```

核对回复的 `ok`、`T` 和 `id`。`accel_raw`、`gyro_raw` 是三轴有符号计数，`quaternion_xyzw` 按 X、Y、Z、W 排列。

## 多块 IMU

如有 ID 冲突，每次只接一块，用此页的修改 ID 功能（`T=750`）分配未占用的 ID。当前固件接受 0–253，旧 ID 与新 ID 必须不同。改完重新扫描确认，再接入下一块。写入失败时先扫描，避免反复写入。

继续开发 · [用 AI 辅助开发](ai-development.md)
