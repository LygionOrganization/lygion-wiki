# JSON 接口

按要控制的功能查找指令，复制完整 JSON 后修改参数即可。以下说明适用于 RoboCore S3 完整控制固件。

## 按功能找指令

| 要做什么 | 完整指令 |
| --- | --- |
| 扫描总线上的设备 ID | [扫描 T700](json-reference.md#scan) |
| 设置步进模式、移动、停止或关闭输出 | [步进驱动 T720–726](json-reference.md#stepper) |
| 读取或校准编码器 | [编码器 T730 / T732](json-reference.md#encoder) |
| 设置 TTL Node 的 PWM、RGB，读取 S.BUS | [TTL Node T710–713](json-reference.md#node) |
| 控制 SCS、HLS、STS/SMS 舵机及多轴同步 | [总线舵机](json-reference.md#servos) |
| 读取板载惯性传感器 | [QMI8658A T740](json-reference.md#imu) |
| 显示 OLED 文字、蜂鸣或控制外接灯光 | [外接模块](json-reference.md#modules) |
| 修改 Wi-Fi、设置 USB/UART 消息输出 | [网络与消息输出](json-reference.md#network) |
| 通过 ESP-NOW 向其它设备发送 JSON | [ESP-NOW T410–415](json-reference.md#espnow) |
| 创建、读取、保存和运行任务脚本 | [任务指令](json-reference.md#missions) · [使用步骤](automation.md) |
| 使用已配置的机械臂或四路轮毂电机机构 | [机械臂](json-reference.md#arm) · [四路轮毂电机](json-reference.md#hub) |
| 发送原始 CAN 帧、重启或清除设置 | [系统维护](json-reference.md#system) |

[完整 JSON 功能指令](json-reference.md) 按用途分类；点击指令名称即可展开完整示例和该功能的参数说明。

## 先发送一条扫描指令

打开主板 WEB UI 的 **JSON 调试**，粘贴以下指令并点击发送：

```json
{"T":700,"first":0,"last":20,"rid":1}
```

这会扫描 ID0–20，不发送运动目标。按实际设备调整扫描范围，允许 0–253；主控总线波特率必须与设备一致。扫描只确认 ID 有应答，不识别型号；ID 重复的设备需要分别连接后修改。

返回示意：

```json
{"T":700,"rid":1,"ok":true,"ids":[1,5],"first":0,"last":20}
```

`rid:1` 用于确认这是本次请求的结果，`ok:true` 表示该操作成功；`ids` 是应答的 ID。没有设备应答时列表可以为空，先检查供电、线序和波特率。

### 从程序发送

| 方式 | 如何发送和读取结果 |
| --- | --- |
| USB CDC | 连接主板原生 Type-C USB，每条 UTF-8 JSON 后加换行，持续逐行读取回复；忽略不是 JSON 的日志行 |
| HTTP | `POST http://192.168.4.1/api/cmd`，类型为 `application/json`；随后读取 `GET /api/result` 并匹配本次 rid |
| WebSocket | 连接 `ws://192.168.4.1/ws`，每帧发送一个完整 JSON，持续接收并匹配 rid |
| WEB UI | JSON 调试会显示发送内容与对应结果 |

PowerShell 示例，设备地址按当前网络修改：

```powershell
Invoke-RestMethod -Method Post -Uri http://192.168.4.1/api/cmd -ContentType application/json -Body '{"T":700,"first":0,"last":20,"rid":1}'
Invoke-RestMethod -Uri http://192.168.4.1/api/result
```

HTTP `202` 只表示已接收，不是执行成功。若读到的 rid 还不是 1，稍后再读取结果，不要重新提交同一操作。`/api/result` 只保存最新结果；每次使用新的整数 rid（0–4294967295），同时最多等待一条请求。完整程序见 [电脑/上位机控制](python.md)。

每条指令最多 **255 UTF-8 字节**，不含串口末尾换行。通过 HTTP 或 WebSocket 发送时，一个请求或文本帧放一个完整对象；不要把多个对象拼在一次发送中。

### 多个操作怎么执行

配置模式、使能、设置目标等操作需**逐条发送，等待结果后再继续**。不要一次粘贴多条配置后直接连续发出。持续控制时应及时更新目标，较旧的待处理目标可能被更新值替代。

要在主板上按固定顺序执行多步操作，可使用 [任务脚本](automation.md)。任务运行时先停止循环，再修改设备或调试其它指令。超时并不表示一定没执行，先读取当前状态再决定下一步。

## 步进电机：模式、使能、运动和停止 {#stepper-example}

以 ID1 为例，分别发送以下指令，每一步成功后再继续。设备 ID 按实际接线修改。

**1. 设置位置模式。** 模式切换会关闭输出。

```json
{"T":721,"id":1,"mode":0,"rid":10}
```

**2. 使能输出。**

```json
{"T":726,"id":1,"enable":1,"rid":11}
```

**3. 发送位置目标。** 把 pos 修改为当前位置附近、机械行程内的小幅目标。

```json
{"T":724,"id":1,"pos":3200,"speed":100,"acc":10,"current":150,"rid":12}
```

pos 为位置计数，范围 0–65534；speed=1–32767，acc=0–254，current=0–1000，均按驱动器寄存器定义，current 不是安培。目标写入成功不表示机构已经到位，继续读取反馈：

```json
{"T":723,"id":1,"rid":13}
```

连续转动使用 mode=1，重新使能后用 T725 发送正/负 speed；speed=0 停止转动。关闭输出使用：

```json
{"T":726,"id":1,"enable":0,"rid":14}
```

模式 0/1 可直接切换，无需重启；本流程不设置电机相位。跟随模式、当前位置基准、改 ID 和连续速度完整示例见 [步进驱动指令](json-reference.md#stepper)。

## 舵机、编码器和 TTL Node

| 使用目标 | 推荐步骤 |
| --- | --- |
| STS/SMS 舵机 | 用 T15 读取反馈，再用 T11 发送当前位置附近的小幅目标；具体位置和速度按型号设置 |
| HLS 舵机 | 用 T25 读取反馈，T21 设置目标；使用非零速度，核对电流限制和行程 |
| SCS 舵机 | 用 T35 读取反馈，T31 设置目标；不要把其它舵机的位置范围直接用于 SCS |
| TTL Encoder E02 | T732 读取位置和速度；每圈 4096 计数。T730 设置当前基准，不是运动指令，不要反复校准 |
| TTL Node PWM | T711，ch=1/2，pwm=0–1000；初次测试从 0 开始 |
| TTL Node RGB | T712，ch=0 控制两组灯、1/2 选择一组；r=0–7，g/b=0–3 |
| TTL Node S.BUS | 连接接收机后使用 T713，结合通道和接收状态判断数据 |

例如，读取 ID1 的编码器：

```json
{"T":732,"id":1,"rid":20}
```

完整位置、速度、同步控制和修改 ID 示例分别在 [舵机](json-reference.md#servos)、[编码器](json-reference.md#encoder) 和 [TTL Node](json-reference.md#node) 中。修改 ID 时只连接目标设备，选择未占用的新 ID，完成后重新扫描。

## OLED 和蜂鸣器

以下功能需要外接 **User Interface Module (A)**。

在 OLED 同时显示四行文字：

```json
{"T":204,"l1":"Hello","l2":"RoboCore S3","l3":"Ready","l4":"","rid":30}
```

短暂蜂鸣：

```json
{"T":206,"freq":1000,"duration":100,"rid":31}
```

freq 单位 Hz，duration 单位 ms。清屏、单行显示、刷新和其它外接灯光指令见 [外接模块](json-reference.md#modules)。

## 读取板载惯性传感器

```json
{"T":740,"rid":40}
```

先检查 ok；成功时 accel_g 为 XYZ 加速度（g）、gyro_dps 为 XYZ 角速度（°/s）、temperature_c 为温度（°C）。sample_count 相同表示同一份采样；sample_age_ms 表示采样距当前的时间。仅使用有效的新鲜数据。

连续查看可直接读取 `GET /api/imu`，建议每秒约 10 次或更低，逐次等待响应。`imu_not_present` 表示未检测到传感器，`imu_no_fresh_sample` 表示没有可用的新鲜数据。网页中的相对航向可能漂移，不代表绝对方位。

`GET /api/info` 可查看固件、总线波特率、IMU、Wi-Fi 地址和任务运行状态。

## Wi-Fi 和消息输出

修改网络设置使用完整的 T400，例如保留热点并配置 2.4 GHz 路由器：

```json
{"T":400,"mode":1,"ap_ssid":"Robot","ap_password":"12345678","channel":1,"sta_ssid":"Your2GSSID","sta_password":"YourPassword","rid":50}
```

修改后原连接可能中断。重新连接热点，或从路由器设备列表查看主板 IP。当前连接状态和 IP 可通过 `GET /api/info` 查看。

读取消息输出设置使用 T603，修改使用 T604。关闭 usb 后原生 USB 不再输出结果；串口模式和回复开关按实际通信方式设置。完整示例见 [网络与消息输出](json-reference.md#network)。

## ESP-NOW 发送 JSON

先确保两台设备在同一 Wi-Fi 信道。用 T412 读取 MAC，用 T414 在发送端添加接收端 MAC，并在接收端添加发送端 MAC。接收端使用 T411 的 mode=1 接收已添加来源。

例如，添加一个对端（替换为实际 MAC，保留冒号）：

```json
{"T":414,"mac":"AA:BB:CC:DD:EE:FF","rid":60}
```

向该设备发送 OLED 指令，接收端需接有 UI 模块：

```json
{"T":413,"mac":"AA:BB:CC:DD:EE:FF","data":"{\"T\":204,\"l1\":\"Hello\",\"l2\":\"\",\"l3\":\"\",\"l4\":\"\"}","rid":61}
```

data 是转义后的 JSON 字符串；无线消息内容最多 249 UTF-8 字节，外层请求含转义和 rid 后仍须不超过 255 字节。该方式不会自动把远端执行结果传回来，需从接收端的 USB 或网页检查实际结果。

T411 的 mode=0 关闭接收，1 接收已添加来源，2 接受任意来源；按实际发送设备配置。完整初始化、MAC 和发送示例见 [ESP-NOW 指令](json-reference.md#espnow)。

## 保存和运行任务

多步操作需要在主板按顺序执行时，用 T301 创建任务、T303 添加步骤、T302 读取核对、T308 运行；保存本身不会运行动作。WEB UI 可完成编辑、校验保存和导入/导出，详见 [网页自动化脚本](automation.md)。

普通任务使用自定义名称。boot 为系统配置保留名；boot_user 在开机时自动循环执行，使用前检查全部动作。

```json
{"T":0}
```

T0 用于退出任务循环，**不是电机停止指令**。连续转动用设备对应的速度 0 指令停止，关闭步进输出使用 T726 的 enable=0。

## 如何判断结果

| 看到的结果 | 含义和下一步 |
| --- | --- |
| HTTP 202 | 已接收请求；继续读取执行结果并匹配 rid |
| ok:true | 该指令报告成功；位置目标写入成功不等于机构已经到位 |
| ok:false | 检查 error 和目标设备的供电、ID、波特率与参数 |
| dispatched:true | 指令处理器已分发，未证明机械动作完成；读取设备反馈确认 |
| 收到其它 rid | 是其它请求的结果，不要当成本次操作成功 |
| 请求超时 | 先查询当前状态；改 ID 后先扫描，保存任务后先读取，不要直接重复写入或动作 |

T723 的 reply_status 是回复状态标志，device_status 才是驱动实际状态；限流不等于故障。需要确认动作是否完成时，读取相应设备反馈。
