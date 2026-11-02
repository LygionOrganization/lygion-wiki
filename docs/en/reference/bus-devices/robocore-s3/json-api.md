# JSON Interface

Find the function you need, copy its complete JSON command, and adapt the parameters. This guide covers the RoboCore S3 complete control firmware.

## Find a command by function

| Goal | Complete commands |
| --- | --- |
| Scan device IDs | [Bus scan T700](json-reference.md#scan) |
| Set stepper modes, move, stop or disable outputs | [Stepper T720–726](json-reference.md#stepper) |
| Read or calibrate an encoder | [Encoder T730 / T732](json-reference.md#encoder) |
| Use TTL Node PWM, RGB or S.BUS | [TTL Node T710–713](json-reference.md#node) |
| Control SCS, HLS, STS/SMS servos or synchronized axes | [Bus servos](json-reference.md#servos) |
| Read the onboard IMU | [QMI8658A T740](json-reference.md#imu) |
| Display OLED text, sound a buzzer or control external lights | [External modules](json-reference.md#modules) |
| Configure Wi-Fi or USB/UART message outputs | [Networking and outputs](json-reference.md#network) |
| Send JSON to another device over ESP-NOW | [ESP-NOW T410–415](json-reference.md#espnow) |
| Create, read, save and run missions | [Mission commands](json-reference.md#missions) · [Workflow](automation.md) |
| Use a configured arm or compatible four-channel hub drive | [Arm](json-reference.md#arm) · [Hub motors](json-reference.md#hub) |
| Send raw CAN frames, restart or erase settings | [System maintenance](json-reference.md#system) |

The [complete functional reference](json-reference.md) groups commands by purpose. Expand a command to copy its full example and read its own parameter notes.

## Send a scan first

Open **JSON tools** in the board's WEB UI, paste this command and press Send:

```json
{"T":700,"first":0,"last":20,"rid":1}
```

It scans IDs0–20 without sending a motion target. Adapt the range to your devices;0–253 is allowed. The controller bus bitrate must match the devices. A scan finds responding IDs, not device types. Connect duplicate-ID devices separately before changing their IDs.

Illustrative reply:

```json
{"T":700,"rid":1,"ok":true,"ids":[1,5],"first":0,"last":20}
```

rid1 identifies this request, ok:true reports success, and ids lists responders. An empty list is possible; check power, wiring and bitrate first.

### Send from a program

| Transport | Send and receive |
| --- | --- |
| USB CDC | Connect native Type-C USB; send one UTF-8 JSON line plus newline and keep reading lines. Ignore non-JSON log lines |
| HTTP | POST to http://192.168.4.1/api/cmd with Content-Type: application/json; then GET /api/result and match this rid |
| WebSocket | Connect ws://192.168.4.1/ws, send one complete JSON per frame and match incoming results by rid |
| WEB UI | JSON tools display the request and its matched result |

PowerShell example; adjust the device address for your network:

```powershell
Invoke-RestMethod -Method Post -Uri http://192.168.4.1/api/cmd -ContentType application/json -Body '{"T":700,"first":0,"last":20,"rid":1}'
Invoke-RestMethod -Uri http://192.168.4.1/api/result
```

HTTP202 acknowledges reception, not execution. If rid is not yet1, read again later instead of resubmitting the operation. /api/result keeps only the latest result. Use a new integer rid0–4294967295 per request and wait for one request at a time. See [PC / host control](python.md) for complete clients.

Each command must fit **255 UTF-8 bytes**, excluding the serial newline. Use one complete object per HTTP request or WebSocket text frame; do not concatenate several objects into one send.

### Perform several operations

Send mode, enable, target and other configuration operations **one at a time, waiting for each result**. Do not paste and rapidly send several configuration commands. During continuous control, update the intended target promptly; older pending targets may be replaced by new values.

Use [missions](automation.md) for ordered operations on the board. Stop a running loop before configuring or debugging other devices. A timeout does not prove that an operation did not execute: inspect current state before deciding what to do next.

## Stepper: mode, enable, movement and stop {#stepper-example}

These examples use ID1; replace it with your actual device ID. Send each command separately and wait for success.

**1. Select position mode.** Changing mode disables the outputs.

```json
{"T":721,"id":1,"mode":0,"rid":10}
```

**2. Enable outputs.**

```json
{"T":726,"id":1,"enable":1,"rid":11}
```

**3. Send a position target.** Change pos to a small target near the current position within your mechanical range.

```json
{"T":724,"id":1,"pos":3200,"speed":100,"acc":10,"current":150,"rid":12}
```

pos is a position count0–65534; speed1–32767, acc0–254 and current0–1000 follow driver-register definitions. current is not amperes. A successful target write does not mean the mechanism has arrived. Read feedback:

```json
{"T":723,"id":1,"rid":13}
```

For continuous rotation, select mode1, enable again and use T725 with positive/negative speed. speed0 stops rotation. To disable outputs:

```json
{"T":726,"id":1,"enable":0,"rid":14}
```

Modes0/1 switch without reboot; this workflow does not configure motor phase. See the [stepper reference](json-reference.md#stepper) for follower mode, position reference, ID changes and complete velocity examples.

## Servos, encoders and TTL Node

| Device / goal | Recommended steps |
| --- | --- |
| STS/SMS servo | Read with T15, then use T11 for a small target near the current position; position and speed depend on the model |
| HLS servo | Read with T25 and set a target with T21; use nonzero speed and check current limit and travel |
| SCS servo | Read with T35 and set a target with T31; do not reuse another servo family's position range |
| TTL Encoder E02 | Read position/speed with T732;4096 counts/turn. T730 sets a reference, not a motion target; avoid repeated calibration |
| TTL Node PWM | T711: ch1/2 and pwm0–1000. Start at0 |
| TTL Node RGB | T712: ch0 controls both groups, ch1/2 selects one; r0–7 and g/b0–3 |
| TTL Node S.BUS | Connect a receiver and use T713; evaluate receive status together with channel values |

For example, read an ID1 encoder:

```json
{"T":732,"id":1,"rid":20}
```

Full position, velocity, synchronization and ID examples are grouped under [servos](json-reference.md#servos), [encoders](json-reference.md#encoder) and [TTL Node](json-reference.md#node). Connect only the target when changing an ID, choose an unused new ID and scan afterward.

## OLED and buzzer

These functions require the external **User Interface Module (A)**.

Display four OLED lines together:

```json
{"T":204,"l1":"Hello","l2":"RoboCore S3","l3":"Ready","l4":"","rid":30}
```

Sound a short beep:

```json
{"T":206,"freq":1000,"duration":100,"rid":31}
```

freq is Hz; duration is ms. See [external modules](json-reference.md#modules) for clear, single-line, refresh and other light commands.

## Read the onboard IMU

```json
{"T":740,"rid":40}
```

Check ok first. accel_g is XYZ acceleration in g, gyro_dps XYZ angular velocity in degrees/s and temperature_c degrees C. Equal sample_count values identify the same sample; sample_age_ms reports its age. Use valid fresh data only.

For continuous viewing, GET /api/imu sequentially at around10Hz or less. imu_not_present means no sensor was detected; imu_no_fresh_sample means no usable fresh reading. Relative heading in the web view can drift and is not absolute orientation.

GET /api/info reports firmware, bus bitrate, IMU, Wi-Fi addresses and mission state.

## Wi-Fi and message outputs

Use a full T400 request to change networking, for example keeping an AP and joining a2.4GHz router:

```json
{"T":400,"mode":1,"ap_ssid":"Robot","ap_password":"12345678","channel":1,"sta_ssid":"Your2GSSID","sta_password":"YourPassword","rid":50}
```

The current connection may drop. Reconnect to the AP or find the assigned IP in your router. GET /api/info reports current connection state and addresses.

Read message outputs with T603 and change them with T604. Disabling usb suppresses native USB results. Set serial mode and reply switches for the transport you use; see [networking and outputs](json-reference.md#network).

## Send JSON over ESP-NOW

Both devices must use the same Wi-Fi channel. Read MACs with T412. Use T414 on the sender to add the receiver, and on the receiver to add the sender. Set receiver T411 mode1 to accept added senders.

Add a peer, replacing this colon-separated MAC:

```json
{"T":414,"mac":"AA:BB:CC:DD:EE:FF","rid":60}
```

Send an OLED command to that device; the recipient needs a UI module:

```json
{"T":413,"mac":"AA:BB:CC:DD:EE:FF","data":"{\"T\":204,\"l1\":\"Hello\",\"l2\":\"\",\"l3\":\"\",\"l4\":\"\"}","rid":61}
```

data is an escaped JSON string. Wireless message content is limited to249 UTF-8 bytes; the entire outer request, including escaping and rid, must still fit255 bytes. Remote execution results are not automatically sent back. Check the receiving device's USB or web interface for the actual result.

T411 mode0 disables reception, mode1 accepts added senders and mode2 accepts any sender. Configure the intended devices. See [ESP-NOW commands](json-reference.md#espnow) for initialization, MAC and send examples.

## Save and run missions

For ordered operations, create with T301, append with T303, read/check with T302 and run with T308. Saving alone does not execute actions. The WEB UI supports editing, verified saving and import/export; see [Web automation](automation.md).

Use a custom name for ordinary missions. boot is reserved system configuration; boot_user loops at startup, so review all actions before using that name.

```json
{"T":0}
```

T0 exits mission loops; **it is not a motor-stop command**. Stop continuous rotation using the device's speed0 command; use T726 enable0 to disable stepper outputs.

## Understand the result

| Result | Meaning and next step |
| --- | --- |
| HTTP202 | Request received; continue reading and match rid |
| ok:true | The command reports success; a position-target write does not prove arrival |
| ok:false | Check error, device power, ID, bitrate and parameters |
| dispatched:true | The handler dispatched the command, without proving mechanical completion; read device feedback |
| A different rid | A result for another request; do not treat it as this operation's success |
| Timeout | Read current state first; scan after an ID change and read after saving a mission instead of repeating writes or actions immediately |

For T723, reply_status contains reply flags and device_status is actual driver state; current limiting alone is not a fault. Read the relevant device feedback to confirm whether an action has completed.
