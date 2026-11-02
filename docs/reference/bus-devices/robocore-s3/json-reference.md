# 完整 JSON 功能指令

按功能查找，点击指令名称展开后复制完整 JSON。用途、参数单位和使用条件紧跟在每条指令下方。

开始前可先看 [JSON 接口使用指南](json-api.md)。示例中的设备 ID、位置和速度需要按实际接线与机械行程修改；每次等待一条操作的结果后再发送下一条。

需要编写程序时，可给请求添加整数 `rid` 并在结果中匹配；单条完整指令最多 255 UTF-8 字节。运动、改 ID 和校准示例会操作实际设备，发送前核对目标。

## 扫描总线设备 {#scan}

??? example "T700 · 扫描总线 ID"

    ```json
    {"T":700,"first":0,"last":20}
    ```

    扫描 first–last 范围内的设备 ID，范围 0–253，返回 ids 列表；扫描只确定是否应答，不识别设备型号。

## 步进驱动器 {#stepper}

先选择模式，再按需使能，最后发送目标；停止转动与关闭输出是两种操作，见 [步进电机示例](json-api.md#stepper-example)。

??? example "T720 · 步进驱动 / 编码器修改 ID"

    ```json
    {"T":720,"id":1,"new_id":2}
    ```

    id/new_id 为不同的 0–253 整数；逐个接入设备，写入后验证新 ID。编码器与步进驱动共用此接口。

??? example "T721 · 步进驱动模式"

    ```json
    {"T":721,"id":1,"mode":0}
    ```

    mode=0 位置、1 连续转动、2 从动。mode=2 必须提供 leader_id（从 ID，0–253，与本机主 ID 不同），其值与被跟随设备 ID 相同。模式写入关闭输出；0/1 切换无需重启。

??? example "T722 · 步进驱动位置基准"

    ```json
    {"T":722,"id":1,"pos":0}
    ```

    设置步进驱动器当前位置基准，pos=0–65534；该操作修改参考坐标，不是移动到目标位置。

??? example "T723 · 步进驱动反馈"

    ```json
    {"T":723,"id":1}
    ```

    读取步进位置、速度和驱动状态。reply_status 为通信回复标志，device_status 为驱动实际状态；限流不等于故障。

??? example "T724 · 步进驱动位置目标"

    ```json
    {"T":724,"id":1,"pos":3200,"speed":100,"acc":10,"current":150}
    ```

    pos=0–65534，speed=1–32767，acc=0–254，current=0–1000。原始寄存器单位，current 不是安培。需先设位置模式并使能。

??? example "T725 · 步进驱动连续速度"

    ```json
    {"T":725,"id":1,"speed":0,"acc":10,"current":150}
    ```

    speed=-32767–32767，0 停止；acc=0–254，current=0–1000。先设连续模式并使能。

??? example "T726 · 步进驱动输出开关"

    ```json
    {"T":726,"id":1,"enable":0}
    ```

    enable=0 失能，1 使能。

## 编码器 {#encoder}

??? example "T730 · 编码器位置基准"

    ```json
    {"T":730,"id":1,"pos":0}
    ```

    pos=0–65534；当前位置基准写入设备，不产生运动。

??? example "T732 · 编码器位置与速度"

    ```json
    {"T":732,"id":1}
    ```

    返回 pos/speed；每圈 4096 计数，多圈位置 0–65534，掉电不保留累计圈数。

## TTL Node {#node}

??? example "T710 · TTL Node 修改 ID"

    ```json
    {"T":710,"id":1,"new_id":2}
    ```

    将 TTL Node 的 id 改为 new_id。一次只接一个待改设备，新 ID 应未被占用；修改后重新扫描确认。

??? example "T711 · TTL Node PWM"

    ```json
    {"T":711,"id":1,"ch":1,"pwm":0}
    ```

    TTL Node PWM：ch 为 1 或 2，pwm 为 0–1000（0–100% 占空比）；初次测试从 0 开始。

??? example "T712 · TTL Node RGB"

    ```json
    {"T":712,"id":1,"ch":0,"r":1,"g":0,"b":0}
    ```

    TTL Node RGB：ch=0 控制两组灯，1/2 选择单组；r=0–7，g/b=0–3，属于量化色值。

??? example "T713 · TTL Node 读取 S.BUS"

    ```json
    {"T":713,"id":1}
    ```

    读取 TTL Node 的 16 个 S.BUS 原始通道及接收状态。先连接接收机，并结合状态判断数据是否有效。

## 总线舵机 {#servos}

??? example "T10 · 设置主控总线波特率"

    ```json
    {"T":10,"baud":1000000}
    ```

    设置主控设备总线波特率，baud 单位 bit/s；示例为 1 Mbps，必须与所接设备一致。

??? example "T11 · STS/SMS 位置控制"

    ```json
    {"T":11,"id":1,"pos":2047,"spd":100,"acc":0}
    ```

    STS/SMS 位置目标：pos、spd、acc 为该型号的原始位置、速度和加速度参数。示例位置 2047，发送前改为当前机械行程内的小幅目标。

??? example "T12 · STS/SMS 设置中位"

    ```json
    {"T":12,"id":1}
    ```

    将当前机械位置设置为舵机支持的中位基准；先把机构放在参考位置。此操作不是移动到中位。

??? example "T13 · STS/SMS 修改 ID"

    ```json
    {"T":13,"old_id":1,"new_id":2}
    ```

    old_id / new_id 为不同的 0–253 整数。逐个接入设备，拒绝已占用的新 ID，并在写入后验证新 ID。

??? example "T14 · STS/SMS 扭矩开关"

    ```json
    {"T":14,"id":1,"state":1}
    ```

    STS/SMS 扭矩开关：state=1 使能，0 释放。释放前支撑可能下落的负载。

??? example "T15 · STS/SMS 状态反馈"

    ```json
    {"T":15,"id":1}
    ```

    读取指定 STS/SMS 舵机的反馈，不发送位置目标。

??? example "T16 · STS/SMS 同步控制"

    ```json
    {"T":16,"id":[1,2],"idn":2,"pos":[2047,2047],"spd":[100,100],"acc":[0,0]}
    ```

    同时发送多轴 STS/SMS 目标。id、pos、spd、acc 按相同下标对应，数组长度均等于 idn；每轴 ID 唯一。

??? example "T17 · STS/SMS 简化同步控制"

    ```json
    {"T":17,"id":[1,2],"idn":2,"pos":[2047,2047]}
    ```

    速度与加速度固定为0，0的含义按舵机型号；需要限速时用T=16。

??? example "T21 · HLS 位置控制"

    ```json
    {"T":21,"id":1,"pos":2047,"spd":100,"acc":0,"cl":500}
    ```

    HLS 位置目标：pos、spd、acc 为舵机寄存器参数；cl 为电流限制参数，不直接表示安培。请使用非零速度并核对机械行程。

??? example "T22 · HLS 设置中位"

    ```json
    {"T":22,"id":1}
    ```

    设置 HLS 当前机械位置的中位基准；先按舵机要求放置机构。

??? example "T23 · HLS 修改 ID"

    ```json
    {"T":23,"old_id":1,"new_id":2}
    ```

    old_id / new_id 为不同的 0–253 整数。逐个接入设备，拒绝已占用的新 ID，并在写入后验证新 ID。

??? example "T24 · HLS 扭矩开关"

    ```json
    {"T":24,"id":1,"state":1}
    ```

    HLS 扭矩开关：state=1 使能，0 释放；释放前支撑负载。

??? example "T25 · HLS 状态反馈"

    ```json
    {"T":25,"id":1}
    ```

    读取指定 HLS 舵机的反馈，不发送位置目标。

??? example "T26 · HLS 同步控制"

    ```json
    {"T":26,"id":[1,2],"idn":2,"pos":[2047,2047],"spd":[100,100],"acc":[0,0],"tor":[500,500]}
    ```

    同时发送多轴 HLS 目标。各数组按下标对应，长度均为 idn；tor 为每轴电流限制寄存器参数，不是安培。

??? example "T27 · HLS 简化同步控制"

    ```json
    {"T":27,"id":[1,2],"idn":2,"pos":[2047,2047],"tor":[500,500]}
    ```

    固定速度60、加速度50；tor 数组指定各轴电流限制。需要完整参数时用T=26。

??? example "T31 · SCS 位置控制"

    ```json
    {"T":31,"id":1,"pos":511,"time":0,"spd":100}
    ```

    SCS 位置目标：pos 通常为 0–1023，time 为毫秒，spd 为该型号速度参数。不要将 time=0、spd=0 当作停止指令。

??? example "T33 · SCS 修改 ID"

    ```json
    {"T":33,"old_id":1,"new_id":2}
    ```

    old_id / new_id 为不同的 0–253 整数。逐个接入设备，拒绝已占用的新 ID，并在写入后验证新 ID。

??? example "T34 · SCS 扭矩开关"

    ```json
    {"T":34,"id":1,"state":1}
    ```

    SCS 扭矩开关：state=1 使能，0 释放；释放前支撑负载。

??? example "T35 · SCS 状态反馈"

    ```json
    {"T":35,"id":1}
    ```

    读取指定 SCS 舵机的反馈，不发送位置目标。

??? example "T36 · SCS 同步控制"

    ```json
    {"T":36,"id":[1,2],"idn":2,"pos":[511,511],"spd":[100,100]}
    ```

    同时发送多轴 SCS 目标。id、pos、spd 按相同下标对应，数组长度均等于 idn；位置按 SCS 行程设置。

??? example "T37 · SCS 简化同步控制"

    ```json
    {"T":37,"id":[1,2],"idn":2,"pos":[511,511]}
    ```

    速度固定为0，可能代表最高速度；需要限速时用T=36。

??? example "T100 · 设置主控总线波特率"

    ```json
    {"T":100,"baud":1000000}
    ```

    设置主控设备总线波特率，baud 单位 bit/s；新程序可使用 T10。

??? example "T101 · 选择通用舵机类型"

    ```json
    {"T":101,"type":1}
    ```

    type=0 SCS、1 STS/SMS、2 HLS；优先使用明确区分型号的指令。

??? example "T102 · 设置舵机坐标换算"

    ```json
    {"T":102,"steps":4096,"angle":360}
    ```

    steps 为舵机每圈计数，angle 为行程角度；这是舵机坐标换算，与外接编码器无关。

??? example "T103 · 通用舵机反馈"

    ```json
    {"T":103,"id":1}
    ```

    读取通用舵机反馈；先用 T101 选择所接舵机类型。

??? example "T104 · 通用舵机 Ping"

    ```json
    {"T":104,"id":1}
    ```

    查询指定 ID 的通用舵机是否应答；先核对型号选择与波特率。

??? example "T105 · 通用舵机修改 ID"

    ```json
    {"T":105,"old_id":1,"new_id":2}
    ```

    通用舵机从 old_id 修改为 new_id；一次只接目标设备，使用未占用的新 ID，完成后重新扫描。

??? example "T106 · 通用舵机设置中位"

    ```json
    {"T":106,"id":1}
    ```

    按已选择的舵机类型设置当前中位基准；先把机构放在参考位置，不用于命令机构回中。

??? example "T107 · 通用舵机移动至中位"

    ```json
    {"T":107,"id":1}
    ```

    命令已选择类型的舵机移动到中位，发送前确认机构允许该动作。

??? example "T108 · 通用舵机扭矩开关"

    ```json
    {"T":108,"id":1,"state":1}
    ```

    通用舵机扭矩开关：state=1 使能，0 释放；先用 T101 选择类型。

??? example "T109 · SCS 步数控制"

    ```json
    {"T":109,"id":1,"pos":512,"time":0,"spd":100,"move":1}
    ```

    SCS 位置计数控制，pos 为目标计数；move=1 立即发送动作，move=0 预置后由 T118 触发。time 为毫秒。

??? example "T112 · SCS 角度控制"

    ```json
    {"T":112,"id":1,"mid":512,"ang":10,"spd":10,"move":1}
    ```

    SCS 角度控制：mid 为参考位置计数，ang 为度，spd 为度/秒；依赖 T102 设置的换算参数。move=0 可预置后由 T118 触发。

??? example "T115 · SCS 弧度控制"

    ```json
    {"T":115,"id":1,"mid":512,"rad":0.785,"spd":0.2,"move":1}
    ```

    SCS 弧度控制：mid 为参考位置计数，rad 为弧度，spd 为弧度/秒；依赖 T102 的换算参数。move=0 可预置。

??? example "T118 · 执行预置舵机动作"

    ```json
    {"T":118}
    ```

    触发通过 move=0 预置的舵机动作；请先为各目标设备写入预置目标。

??? example "T119 · SCS 扭矩限制"

    ```json
    {"T":119,"id":1,"limit":500}
    ```

    兼容高级接口；请使用对应型号驱动库配置扭矩限制。

## 板载惯性传感器 {#imu}

??? example "T740 · 读取板载惯性传感器"

    ```json
    {"T":740}
    ```

    读取板载 QMI8658A：accel_g 为 XYZ 加速度（g），gyro_dps 为 XYZ 角速度（°/s），temperature_c 为温度（°C）。先检查 ok；未检测到传感器返回 imu_not_present。

## 外接 OLED、蜂鸣器与灯光 {#modules}

OLED、按键和蜂鸣器需要外接 User Interface Module (A)；灯光接口也需对应的外接设备。

??? example "T200 · 兼容 LED 单灯颜色"

    ```json
    {"T":200,"id":40,"set":[1,255,0,0]}
    ```

    兼容 LED 控制器：id 为控制器地址，set 为 [灯序号,r,g,b]；需要对应的外接控制器。

??? example "T201 · 兼容 LED 全部颜色"

    ```json
    {"T":201,"id":40,"set":[9,0,0]}
    ```

    兼容 LED 控制器整体颜色：set 为 [r,g,b]；不同于 TTL Node 的 T712 量化色值接口。

??? example "T202 · OLED 单行文字"

    ```json
    {"T":202,"line":1,"text":"Hello, world!","update":1}
    ```

    需要外接 UI Module (A) 的 SSD1306 OLED；line 为 1–4，update=1 立即刷新。默认字体使用 ASCII。

??? example "T203 · OLED 刷新"

    ```json
    {"T":203}
    ```

    需要外接 UI Module (A) 的 SSD1306 OLED；line 为 1–4，update=1 立即刷新。默认字体使用 ASCII。

??? example "T204 · OLED 四行文字"

    ```json
    {"T":204,"l1":"Hello, world!","l2":"Hello, world!","l3":"Hello, world!","l4":"Hello, world!"}
    ```

    需要外接 UI Module (A) 的 SSD1306 OLED；line 为 1–4，update=1 立即刷新。默认字体使用 ASCII。

??? example "T205 · OLED 清屏"

    ```json
    {"T":205}
    ```

    需要外接 UI Module (A) 的 SSD1306 OLED；line 为 1–4，update=1 立即刷新。默认字体使用 ASCII。

??? example "T206 · 外接模块蜂鸣器"

    ```json
    {"T":206,"freq":1000,"duration":1000}
    ```

    freq：Hz；duration：毫秒。蜂鸣器位于外接 UI Module (A)，GPIO21。

??? example "T208 · 兼容 Node 修改 ID"

    ```json
    {"T":208,"old":0,"new":1}
    ```

    保留的旧 Node 接口；新程序建议使用 T=710…713 的参数校验和结构化反馈。

??? example "T209 · 兼容 Node PWM"

    ```json
    {"T":209,"id":0,"ch":0,"pwm":1000}
    ```

    保留的旧 Node 接口；新程序建议使用 T=710…713 的参数校验和结构化反馈。

??? example "T210 · 兼容 Node 单灯颜色"

    ```json
    {"T":210,"id":0,"ch":0,"r":7,"g":7,"b":7}
    ```

    保留的旧 Node 接口；新程序建议使用 T=710…713 的参数校验和结构化反馈。

??? example "T211 · 兼容 Node 刷新"

    ```json
    {"T":211,"id":0,"num":2}
    ```

    保留的旧 Node 接口；新程序建议使用 T=710…713 的参数校验和结构化反馈。

??? example "T212 · 兼容 Node 全灯颜色"

    ```json
    {"T":212,"id":0,"num":2,"r":7,"g":7,"b":7}
    ```

    保留的旧 Node 接口；新程序建议使用 T=710…713 的参数校验和结构化反馈。

## Wi-Fi 与消息输出 {#network}

??? example "T400 · 设置 Wi-Fi"

    ```json
    {"T":400,"mode":1,"ap_ssid":"LYgion","ap_password":"12345678","channel":1,"sta_ssid":"ssid","sta_password":"password"}
    ```

    mode=0 关闭 Wi-Fi，1 开启 AP+STA。STA 后台连接，失败仍保留配置；GET /api/info 查询状态和 IP。路由器须支持 2.4 GHz。

??? example "T401 · 读取 Wi-Fi 配置"

    ```json
    {"T":401}
    ```

    读取当前 Wi-Fi 配置；修改配置使用 T400。分享返回数据前检查其中的网络信息。

??? example "T402 · 读取热点 IP"

    ```json
    {"T":402}
    ```

    读取主控热点的 IP 地址，常见默认地址为 192.168.4.1。

??? example "T403 · 读取路由器分配的 IP"

    ```json
    {"T":403}
    ```

    读取连接路由器后获得的 STA IP；连接状态也可从 GET /api/info 查看。

??? example "T603 · 读取消息输出设置"

    ```json
    {"T":603}
    ```

    读取 echo、uart、usb 消息输出开关；修改使用 T604。

??? example "T604 · 设置消息输出"

    ```json
    {"T":604,"echo":1,"uart":0,"usb":1}
    ```

    echo/uart/usb 为 0 或 1；关闭 usb 后 USB 不再输出结果。

??? example "T605 · UART0 转发模式"

    ```json
    {"T":605,"sf":1}
    ```

    sf=1 转发 UART0 字节到舵机总线（默认）；sf=0 将 UART0 输入按 JSON 解析。

## ESP-NOW {#espnow}

??? example "T410 · 初始化 ESP-NOW"

    ```json
    {"T":410,"longrange":0}
    ```

    longrange：0 普通模式，1 长距离模式；双方需支持并使用兼容模式、同一信道。

??? example "T411 · 设置 ESP-NOW 接收模式"

    ```json
    {"T":411,"mode":1}
    ```

    mode=0 关闭接收；1 只接受已添加对端的来源 MAC；2 接受任意来源。根据实际发送设备设置，通常选 1。

??? example "T412 · 读取 MAC 地址"

    ```json
    {"T":412}
    ```

    读取本机 MAC 地址，用于在另一台设备上添加此板为 ESP-NOW 对端。

??? example "T413 · 发送 ESP-NOW JSON"

    ```json
    {"T":413,"mac":"FF:FF:FF:FF:FF:FF","data":"{\"T\":205}"}
    ```

    mac 为冒号分隔的 MAC；data 为转义的 JSON 字符串。使用 250 字节补零帧，不能任意发送大对象。

??? example "T414 · 添加 ESP-NOW 对端"

    ```json
    {"T":414,"mac":"FF:FF:FF:FF:FF:FF"}
    ```

    mac 为对端 MAC 地址；先确认双方 Wi-Fi 信道相同。

??? example "T415 · ESP-NOW 模拟 MAC 开关"

    ```json
    {"T":415,"fake":0}
    ```

    fake 为兼容应用的模拟 MAC 开关；常规通信保持 0。

## 任务脚本 {#missions}

按顺序运行的多步操作可保存为任务。保存、读取、运行和停止流程见 [网页自动化脚本](automation.md)。

??? example "T0 · 停止任务循环"

    ```json
    {"T":0}
    ```

    请求退出任务循环；不会停止连续转动，也不会关闭电机输出。

??? example "T51 · 等待毫秒数"

    ```json
    {"T":51,"delay":1000}
    ```

    delay：等待时间，毫秒；任务中使用可控制步骤节奏。

??? example "T300 · 列出任务"

    ```json
    {"T":300}
    ```

    offset 默认为 0；每页 16 个名称，next=-1 表示结束；包含未完成草稿。

??? example "T301 · 创建任务"

    ```json
    {"T":301,"name":"demo","intro":"introduction for this mission file."}
    ```

    name：1–32 位英文字母、数字、下划线或连字符；intro 最多 96 UTF-8 字节；不能覆盖已有任务。

??? example "T302 · 读取任务"

    ```json
    {"T":302,"name":"demo"}
    ```

    offset 为从 0 开始的步骤偏移；每页最多 8 步，返回 intro/steps/total/next。

??? example "T303 · 追加任务步骤"

    ```json
    {"T":303,"name":"demo","json":"{\"T\":51,\"delay\":500}"}
    ```

    json 为转义后的 JSON 字符串；最多 64 步、文件最多 16 KB；步骤不能含 rid 或 T=300…399。

??? example "T304 · 插入任务步骤"

    ```json
    {"T":304,"name":"demo","step":1,"json":"{\"T\":51,\"delay\":500}"}
    ```

    step 从 1 开始，插入到指定步骤之前；json 为转义后的 JSON 字符串。

??? example "T305 · 替换任务步骤"

    ```json
    {"T":305,"name":"demo","step":1,"json":"{\"T\":51,\"delay\":500}"}
    ```

    step 从 1 开始，替换现有步骤；json 为转义后的 JSON 字符串。

??? example "T306 · 删除任务步骤"

    ```json
    {"T":306,"name":"demo","step":1}
    ```

    step 从 1 开始，删除指定步骤。

??? example "T307 · 执行一个任务步骤"

    ```json
    {"T":307,"name":"demo","step":1}
    ```

    step 从 1 开始；执行已保存的单步，可能产生运动。

??? example "T308 · 运行任务"

    ```json
    {"T":308,"name":"demo","interval":1000,"loop":1}
    ```

    interval 为每步后额外等待的毫秒数，0–60000；loop 为 1–10000 或 -1 无限循环。用 T=0 退出循环。

??? example "T309 · 删除任务"

    ```json
    {"T":309,"name":"demo"}
    ```

    删除已保存任务，无法撤销。

??? example "T310 · 保存已验证的草稿"

    ```json
    {"T":310,"source":"draft_upload","name":"demo","overwrite":false}
    ```

    source 必须以 draft_ 开头；name 为目标名称。覆盖已有目标必须显式传 overwrite:true。

## 配套机械臂控制 {#arm}

这些预设需要匹配的机构尺寸、舵机 ID、型号及零位；不能直接用于任意机械臂。四轴数组依次为底座、肩、肘、夹爪，角度指令用度，弧度指令用弧度；xyzg 为 [x,y,z,g]，rbzg 为 [r,b,z,g]，位置单位 mm。

??? example "T130 · 读取机械臂零位"

    ```json
    {"T":130}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T131 · 设置机械臂零位"

    ```json
    {"T":131,"pos":[512,512,512,512]}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T132 · 读取机械臂位置"

    ```json
    {"T":132}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T133 · 以当前位置标定机械臂零位"

    ```json
    {"T":133}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T134 · 机械臂关节角度"

    ```json
    {"T":134,"ang":[0,0,0,0]}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T135 · 机械臂关节弧度"

    ```json
    {"T":135,"rad":[0,0,0,0]}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T136 · 机械臂 XYZG 目标"

    ```json
    {"T":136,"xyzg":[260.5,0,122.38,50]}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T137 · 机械臂 RBZG 目标"

    ```json
    {"T":137,"rbzg":[260.5,0,122.38,50]}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T138 · 机械臂平滑 XYZG 运动"

    ```json
    {"T":138,"xyzg":[236.5,0,122.38,0],"spd":0.4}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T139 · 机械臂平滑 RBZG 运动"

    ```json
    {"T":139,"rbzg":[236.5,0,122.38,0],"spd":0.4,"br":200}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T140 · 机械臂最大关节速度"

    ```json
    {"T":140,"spd":1.2}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T141 · 读取机械臂反馈弧度"

    ```json
    {"T":141}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T142 · 读取机械臂目标弧度"

    ```json
    {"T":142}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T143 · 读取 XYZG 解算状态"

    ```json
    {"T":143}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T144 · 读取 RBZG 解算状态"

    ```json
    {"T":144}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T145 · 机械臂周期反馈"

    ```json
    {"T":145,"flag":0,"hz":10}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T146 · 机械臂连续运动"

    ```json
    {"T":146,"flag":0,"axis":0,"delta":0.01}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

??? example "T147 · 机械臂手动标定模式"

    ```json
    {"T":147}
    ```

    仅用于匹配固件几何参数、舵机 ID 和零位的机械臂；不是任意机械臂通用接口。数组顺序为四个关节/坐标分量。

## 配套四通道轮毂电机控制 {#hub}

??? example "T180 · 四路轮毂电机速度"

    ```json
    {"T":180,"A":0,"B":0,"C":0,"D":0}
    ```

    A/B/C/D 为匹配的四路轮毂电机速度，寄存器值 × 0.06 = rpm；不是通用步进控制。

## CAN 原始帧与系统维护 {#system}

??? example "T501 · 发送 CAN 帧"

    ```json
    {"T":501,"id":291,"ext":0,"data":[17,34,51]}
    ```

    CAN 档；id 为标识符，ext=0 标准帧/1 扩展帧，data 最多 8 个 0–255 字节；默认 500 kbps。

??? example "T399 · 清空文件系统"

    ```json
    {"T":399}
    ```

    清空全部任务及文件系统内配置；不自动重启，无法撤销。

??? example "T600 · 重启主控"

    ```json
    {"T":600}
    ```

    立即重启，连接中断；可能无法收到执行回复。

??? example "T601 · 清空 NVS"

    ```json
    {"T":601}
    ```

    清空 NVS 设置；与任务文件系统不同。此操作不可撤销。

??? example "T602 · 清空文件系统"

    ```json
    {"T":602}
    ```

    清空全部任务及文件系统内配置；不自动重启，无法撤销。

<!-- Generated by tools/build_robocore_reference.py. -->
