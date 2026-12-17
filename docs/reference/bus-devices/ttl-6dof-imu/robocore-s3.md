# RoboCore S3 网页查看实时姿态

通过 RoboCore S3 的网页控制台，可以在手机或电脑上查看外接 IMU 的姿态，无需另接适配器。使用 TTL Adapter (A) 连接电脑时，请参阅 [Python 姿态查看器](python-quickstart.md)。

## 查看外接 IMU 的实时姿态

1. 按 [RoboCore S3 快速开始](../robocore-s3/quickstart.md)装好天线，断电连接一块 TTL 6DOF IMU。主控的总线供电电压随输入电压变化。上电前，确认电压在 5–28 V DC 范围内，且符合其他设备的供电要求。
2. 主控上电后，连接其 Wi-Fi 热点。默认名称为 `Robot`，密码为 `12345678`。用浏览器访问 `http://192.168.4.1`。如果改过网络配置，使用当前地址。
3. 在“总线设备”里扫描 ID，确认主控和 IMU 的波特率一致。切换到 **TTL 6DOF IMU**，填入实际 ID（出厂为 1）。另一个“板载惯性传感器”页面显示主控上的 QMI8658A。
4. 点击“读取一次”，检查加速度、角速度及四元数。再点“开始实时显示”，固定主控，只转动外接模块，确认三维模型随模块转动。
5. 点击“航向归零”，将当前方向设为航向角的零点。

离开页面或隐藏标签页后，实时读取会停止。返回时请重新点击“开始实时显示”。如果模型仍不动，请检查反馈状态和接线。

找不到 **TTL 6DOF IMU** 时，先确认[固件版本](../robocore-s3/firmware.md)包含[外接 IMU 页面](https://github.com/LygionOrganization/robocore_s3/blob/main/web/index.html)。

## 读取一帧 JSON

暂停实时显示，在“JSON 调试”中发送下例，使用出厂 ID 1。若已改过 ID，请填入实际值。

```json
{"T":751,"id":1}
```

检查回复中的 `ok` 是否表示成功，并核对 `T` 和 `id` 是否与请求一致。`accel_raw`、`gyro_raw` 是三轴有符号计数，`quaternion_xyzw` 按 X、Y、Z、W 排列。

## 多块 IMU

每次只连接一块 IMU，用外接 IMU 页面的“修改 ID”功能（`T=750`）分配未占用的 ID。当前固件接受 0–253，旧 ID 与新 ID 必须不同。改完重新扫描确认，再接入下一块。写入失败时先扫描，避免反复写入。

[用 AI 编程工具处理 JSON 回复](ai-development.md)
