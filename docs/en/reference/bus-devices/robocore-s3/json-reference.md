# Complete JSON Commands

Find a function, expand its command, and copy the complete JSON. Purpose, units and requirements follow each example.

Start with the [JSON interface guide](json-api.md). Adapt device IDs, positions and speeds to your wiring and mechanical range. Wait for each operation result before sending the next.

When writing a client, add an integer rid and match it in the result. Each complete request must fit255 UTF-8 bytes. Motion, ID and calibration examples operate real devices; check the target before sending.

## Scan bus devices {#scan}

??? example "T700 · Scan bus IDs"

    ```json
    {"T":700,"first":0,"last":20}
    ```

    Scan IDs first through last within0–253 and return ids. A reply identifies an address, not the device model.

## Stepper drivers {#stepper}

Select the mode, enable deliberately, then send a target. Stopping rotation and disabling outputs are separate operations; see the [stepper workflow](json-api.md#stepper-example).

??? example "T720 · Stepper / encoder change ID"

    ```json
    {"T":720,"id":1,"new_id":2}
    ```

    Distinct id/new_id integers in 0–253; connect devices individually. Verifies the new ID. Shared by encoders and steppers.

??? example "T721 · Stepper mode"

    ```json
    {"T":721,"id":1,"mode":0}
    ```

    mode=0 position, 1 velocity, 2 follower. Mode 2 requires leader_id (secondary ID, 0–253, distinct from own primary ID) matching the leader. Mode writes disable output; switching 0/1 needs no restart.

??? example "T722 · Stepper position reference"

    ```json
    {"T":722,"id":1,"pos":0}
    ```

    Set the stepper current-position reference, pos0–65534. This changes its reference coordinate rather than moving to a target.

??? example "T723 · Stepper feedback"

    ```json
    {"T":723,"id":1}
    ```

    Read stepper position, speed and driver state. reply_status contains reply flags; device_status is the actual driver state. Current limiting alone is not a fault.

??? example "T724 · Stepper position target"

    ```json
    {"T":724,"id":1,"pos":3200,"speed":100,"acc":10,"current":150}
    ```

    pos=0–65534, speed=1–32767, acc=0–254, current=0–1000. Register units; current is not amperes. Set position mode and enable first.

??? example "T725 · Stepper continuous speed"

    ```json
    {"T":725,"id":1,"speed":0,"acc":10,"current":150}
    ```

    speed=-32767–32767, 0 stops; acc=0–254, current=0–1000. Set velocity mode and enable first.

??? example "T726 · Stepper output enable"

    ```json
    {"T":726,"id":1,"enable":0}
    ```

    enable=0 disables output, 1 enables it.

## Encoders {#encoder}

??? example "T730 · Encoder position reference"

    ```json
    {"T":730,"id":1,"pos":0}
    ```

    pos=0–65534; saves current position reference without motion.

??? example "T732 · Encoder position and speed"

    ```json
    {"T":732,"id":1}
    ```

    Returns pos/speed; 4096 counts/turn, multi-turn position 0–65534. Accumulated turns do not survive power loss.

## TTL Node {#node}

??? example "T710 · TTL Node change ID"

    ```json
    {"T":710,"id":1,"new_id":2}
    ```

    Change a TTL Node from id to new_id. Connect one target, choose an unused ID, then scan again.

??? example "T711 · TTL Node PWM"

    ```json
    {"T":711,"id":1,"ch":1,"pwm":0}
    ```

    TTL Node PWM: ch is1 or2 and pwm is0–1000 for0–100% duty. Start initial testing at0.

??? example "T712 · TTL Node RGB"

    ```json
    {"T":712,"id":1,"ch":0,"r":1,"g":0,"b":0}
    ```

    TTL Node RGB: ch0 controls both groups, ch1/2 selects one; r0–7 and g/b0–3 are quantized color values.

??? example "T713 · TTL Node read S.BUS"

    ```json
    {"T":713,"id":1}
    ```

    Read16 raw S.BUS channels and receive status from a TTL Node. Connect a receiver and check status before using values.

## Bus servos {#servos}

??? example "T10 · Set controller bus baud rate"

    ```json
    {"T":10,"baud":1000000}
    ```

    Set the controller device-bus bitrate in bit/s. The example uses1 Mbps and must match the attached devices.

??? example "T11 · STS/SMS position"

    ```json
    {"T":11,"id":1,"pos":2047,"spd":100,"acc":0}
    ```

    STS/SMS position target: pos, spd and acc are model-specific raw position, speed and acceleration parameters. Replace2047 with a small target within your mechanical range.

??? example "T12 · STS/SMS calibrate midpoint"

    ```json
    {"T":12,"id":1}
    ```

    Set the current mechanical position as the supported servo midpoint reference. Place the mechanism at its reference first; this does not command a move to centre.

??? example "T13 · STS/SMS change ID"

    ```json
    {"T":13,"old_id":1,"new_id":2}
    ```

    Distinct integer old_id / new_id in 0–253. Connect one device at a time. Rejects occupied IDs and verifies the new ID after writing.

??? example "T14 · STS/SMS torque enable"

    ```json
    {"T":14,"id":1,"state":1}
    ```

    STS/SMS torque: state1 enables, state0 releases. Support loads before releasing torque.

??? example "T15 · STS/SMS feedback"

    ```json
    {"T":15,"id":1}
    ```

    Read feedback from the addressed STS/SMS servo without sending a position target.

??? example "T16 · STS/SMS synchronized targets"

    ```json
    {"T":16,"id":[1,2],"idn":2,"pos":[2047,2047],"spd":[100,100],"acc":[0,0]}
    ```

    Send STS/SMS targets to multiple axes. Matching indices in id, pos, spd and acc describe one axis; every array length equals idn and IDs must be unique.

??? example "T17 · STS/SMS simple synchronized targets"

    ```json
    {"T":17,"id":[1,2],"idn":2,"pos":[2047,2047]}
    ```

    Speed and acceleration are fixed at0; zero semantics depend on the servo. Use T=16 for explicit speed limits.

??? example "T21 · HLS position"

    ```json
    {"T":21,"id":1,"pos":2047,"spd":100,"acc":0,"cl":500}
    ```

    HLS position target: pos, spd and acc are servo register parameters. cl is a current-limit parameter, not amperes. Use nonzero speed and check mechanical range.

??? example "T22 · HLS calibrate midpoint"

    ```json
    {"T":22,"id":1}
    ```

    Set the HLS midpoint reference at the current mechanical position; position the mechanism as required by that model first.

??? example "T23 · HLS change ID"

    ```json
    {"T":23,"old_id":1,"new_id":2}
    ```

    Distinct integer old_id / new_id in 0–253. Connect one device at a time. Rejects occupied IDs and verifies the new ID after writing.

??? example "T24 · HLS torque enable"

    ```json
    {"T":24,"id":1,"state":1}
    ```

    HLS torque: state1 enables and state0 releases. Support the load before release.

??? example "T25 · HLS feedback"

    ```json
    {"T":25,"id":1}
    ```

    Read feedback from the addressed HLS servo without sending a position target.

??? example "T26 · HLS synchronized targets"

    ```json
    {"T":26,"id":[1,2],"idn":2,"pos":[2047,2047],"spd":[100,100],"acc":[0,0],"tor":[500,500]}
    ```

    Send multi-axis HLS targets. Arrays use matching indices and length idn; tor holds per-axis current-limit register values, not amperes.

??? example "T27 · HLS simple synchronized targets"

    ```json
    {"T":27,"id":[1,2],"idn":2,"pos":[2047,2047],"tor":[500,500]}
    ```

    Fixed speed60 and acceleration50; tor sets each axis current limit. Use T=26 for full parameters.

??? example "T31 · SCS position"

    ```json
    {"T":31,"id":1,"pos":511,"time":0,"spd":100}
    ```

    SCS position target: pos is typically0–1023, time is milliseconds and spd is the model-specific speed parameter. time0/spd0 is not a stop command.

??? example "T33 · SCS change ID"

    ```json
    {"T":33,"old_id":1,"new_id":2}
    ```

    Distinct integer old_id / new_id in 0–253. Connect one device at a time. Rejects occupied IDs and verifies the new ID after writing.

??? example "T34 · SCS torque enable"

    ```json
    {"T":34,"id":1,"state":1}
    ```

    SCS torque: state1 enables and state0 releases. Support loads before releasing.

??? example "T35 · SCS feedback"

    ```json
    {"T":35,"id":1}
    ```

    Read feedback from the addressed SCS servo without sending a position target.

??? example "T36 · SCS synchronized targets"

    ```json
    {"T":36,"id":[1,2],"idn":2,"pos":[511,511],"spd":[100,100]}
    ```

    Send SCS targets to multiple axes. id, pos and spd use matching indices and length idn; positions must fit the SCS travel range.

??? example "T37 · SCS simple synchronized targets"

    ```json
    {"T":37,"id":[1,2],"idn":2,"pos":[511,511]}
    ```

    Speed is fixed at0, which may mean maximum speed. Use T=36 for explicit speed limits.

??? example "T100 · Set controller bus baud rate"

    ```json
    {"T":100,"baud":1000000}
    ```

    Set the controller device-bus bitrate in bit/s. New applications may use T10.

??? example "T101 · Select generic servo type"

    ```json
    {"T":101,"type":1}
    ```

    type=0 SCS, 1 STS/SMS, 2 HLS; prefer the model-specific commands.

??? example "T102 · Set servo coordinate conversion"

    ```json
    {"T":102,"steps":4096,"angle":360}
    ```

    steps is servo counts per turn; angle is travel in degrees. This changes servo conversion, not an external encoder.

??? example "T103 · Generic servo feedback"

    ```json
    {"T":103,"id":1}
    ```

    Read generic-servo feedback after selecting the attached servo type with T101.

??? example "T104 · Generic servo ping"

    ```json
    {"T":104,"id":1}
    ```

    Ping a generic servo at the addressed ID; check type selection and bitrate first.

??? example "T105 · Generic servo change ID"

    ```json
    {"T":105,"old_id":1,"new_id":2}
    ```

    Change a generic servo from old_id to new_id. Connect only the target, select an unused new ID and scan afterward.

??? example "T106 · Generic servo calibrate midpoint"

    ```json
    {"T":106,"id":1}
    ```

    Set the current midpoint reference for the selected servo type. Place the mechanism at its reference first; this is not a move-to-centre command.

??? example "T107 · Generic servo move to midpoint"

    ```json
    {"T":107,"id":1}
    ```

    Move the selected servo type to its midpoint. Confirm that the mechanism can safely perform the move.

??? example "T108 · Generic servo torque enable"

    ```json
    {"T":108,"id":1,"state":1}
    ```

    Generic-servo torque: state1 enables and state0 releases. Select the type with T101 first.

??? example "T109 · SCS step position"

    ```json
    {"T":109,"id":1,"pos":512,"time":0,"spd":100,"move":1}
    ```

    SCS position-count control. pos is the target count; move1 executes and move0 defers until T118. time is milliseconds.

??? example "T112 · SCS degree target"

    ```json
    {"T":112,"id":1,"mid":512,"ang":10,"spd":10,"move":1}
    ```

    SCS degree control: mid is the reference count, ang degrees and spd degrees/s, using T102 conversion settings. move0 defers execution until T118.

??? example "T115 · SCS radian target"

    ```json
    {"T":115,"id":1,"mid":512,"rad":0.785,"spd":0.2,"move":1}
    ```

    SCS radian control: mid is the reference count, rad radians and spd radians/s, using T102 conversion settings. move0 defers execution.

??? example "T118 · Trigger deferred servo moves"

    ```json
    {"T":118}
    ```

    Trigger servo actions previously deferred with move0. Write the intended targets to each device first.

??? example "T119 · SCS torque limit"

    ```json
    {"T":119,"id":1,"limit":500}
    ```

    Legacy advanced interface; use the model-specific driver library for torque-limit configuration.

## Onboard IMU {#imu}

??? example "T740 · Read onboard IMU"

    ```json
    {"T":740}
    ```

    Read the onboard QMI8658A: accel_g is XYZ acceleration in g, gyro_dps XYZ angular velocity in degrees/s, and temperature_c degrees C. Check ok first; an absent sensor returns imu_not_present.

## External OLED, buzzer and lights {#modules}

OLED, keys and buzzer require the external User Interface Module (A). Light commands also require their matching external devices.

??? example "T200 · Legacy LED single color"

    ```json
    {"T":200,"id":40,"set":[1,255,0,0]}
    ```

    Compatible external LED controller: id addresses the controller and set is [LED index,r,g,b]. Requires the matching external controller.

??? example "T201 · Legacy LED all colors"

    ```json
    {"T":201,"id":40,"set":[9,0,0]}
    ```

    Set the overall color on a compatible external LED controller with [r,g,b]. This is separate from the TTL Node T712 quantized-color interface.

??? example "T202 · OLED single line"

    ```json
    {"T":202,"line":1,"text":"Hello, world!","update":1}
    ```

    Requires the external UI Module (A) SSD1306 OLED; line is 1–4, update=1 refreshes immediately. Default font uses ASCII.

??? example "T203 · OLED refresh"

    ```json
    {"T":203}
    ```

    Requires the external UI Module (A) SSD1306 OLED; line is 1–4, update=1 refreshes immediately. Default font uses ASCII.

??? example "T204 · OLED four lines"

    ```json
    {"T":204,"l1":"Hello, world!","l2":"Hello, world!","l3":"Hello, world!","l4":"Hello, world!"}
    ```

    Requires the external UI Module (A) SSD1306 OLED; line is 1–4, update=1 refreshes immediately. Default font uses ASCII.

??? example "T205 · OLED clear"

    ```json
    {"T":205}
    ```

    Requires the external UI Module (A) SSD1306 OLED; line is 1–4, update=1 refreshes immediately. Default font uses ASCII.

??? example "T206 · External module buzzer"

    ```json
    {"T":206,"freq":1000,"duration":1000}
    ```

    freq: Hz; duration: milliseconds. Buzzer is on the external UI Module (A), GPIO21.

??? example "T208 · Legacy Node change ID"

    ```json
    {"T":208,"old":0,"new":1}
    ```

    Retained legacy Node interface; prefer T=710…713 for validated fields and structured feedback.

??? example "T209 · Legacy Node PWM"

    ```json
    {"T":209,"id":0,"ch":0,"pwm":1000}
    ```

    Retained legacy Node interface; prefer T=710…713 for validated fields and structured feedback.

??? example "T210 · Legacy Node single LED"

    ```json
    {"T":210,"id":0,"ch":0,"r":7,"g":7,"b":7}
    ```

    Retained legacy Node interface; prefer T=710…713 for validated fields and structured feedback.

??? example "T211 · Legacy Node flush"

    ```json
    {"T":211,"id":0,"num":2}
    ```

    Retained legacy Node interface; prefer T=710…713 for validated fields and structured feedback.

??? example "T212 · Legacy Node all LEDs"

    ```json
    {"T":212,"id":0,"num":2,"r":7,"g":7,"b":7}
    ```

    Retained legacy Node interface; prefer T=710…713 for validated fields and structured feedback.

## Wi-Fi and message outputs {#network}

??? example "T400 · Configure Wi-Fi"

    ```json
    {"T":400,"mode":1,"ap_ssid":"LYgion","ap_password":"12345678","channel":1,"sta_ssid":"ssid","sta_password":"password"}
    ```

    mode=0 disables Wi-Fi, 1 enables AP+STA. STA connects asynchronously; failed connections retain settings. GET /api/info reports state and IP. Use a 2.4 GHz router network.

??? example "T401 · Read Wi-Fi configuration"

    ```json
    {"T":401}
    ```

    Read current Wi-Fi settings; use T400 to change them. Check network information before sharing a response.

??? example "T402 · Read AP IP"

    ```json
    {"T":402}
    ```

    Read the controller AP IP address, commonly192.168.4.1 with default settings.

??? example "T403 · Read station IP"

    ```json
    {"T":403}
    ```

    Read the STA IP assigned after joining a router. GET /api/info also reports connection state.

??? example "T603 · Read message output settings"

    ```json
    {"T":603}
    ```

    Read echo, uart and usb message-output switches; use T604 to change them.

??? example "T604 · Set message outputs"

    ```json
    {"T":604,"echo":1,"uart":0,"usb":1}
    ```

    echo/uart/usb are 0 or 1; disabling usb suppresses USB result output.

??? example "T605 · UART0 forwarding mode"

    ```json
    {"T":605,"sf":1}
    ```

    sf=1 forwards UART0 bytes to the servo bus (default); sf=0 parses UART0 input as JSON.

## ESP-NOW {#espnow}

??? example "T410 · Initialize ESP-NOW"

    ```json
    {"T":410,"longrange":0}
    ```

    longrange: 0 normal, 1 long range. Both peers need compatible mode and the same channel.

??? example "T411 · Set ESP-NOW receive mode"

    ```json
    {"T":411,"mode":1}
    ```

    mode0 disables reception; mode1 accepts added sender MACs; mode2 accepts any sender. Configure the intended senders and normally use1.

??? example "T412 · Read MAC address"

    ```json
    {"T":412}
    ```

    Read this controller MAC address to add it as a peer on another device.

??? example "T413 · Send ESP-NOW JSON"

    ```json
    {"T":413,"mac":"FF:FF:FF:FF:FF:FF","data":"{\"T\":205}"}
    ```

    mac is colon-separated; data is an escaped JSON string. Uses a zero-padded 250-byte frame, not arbitrary large objects.

??? example "T414 · Add ESP-NOW peer"

    ```json
    {"T":414,"mac":"FF:FF:FF:FF:FF:FF"}
    ```

    mac is the peer MAC; both devices must use the same Wi-Fi channel.

??? example "T415 · ESP-NOW synthetic MAC option"

    ```json
    {"T":415,"fake":0}
    ```

    fake is a synthetic MAC option for legacy applications; keep 0 for normal communication.

## Mission scripts {#missions}

Save ordered operations as a mission. See [Web automation](automation.md) for saving, reading, running and stopping scripts.

??? example "T0 · Stop mission loop"

    ```json
    {"T":0}
    ```

    Request mission-loop exit. This does not stop continuous rotation or disable motor outputs.

??? example "T51 · Wait milliseconds"

    ```json
    {"T":51,"delay":1000}
    ```

    delay: milliseconds to wait; useful between mission steps.

??? example "T300 · List missions"

    ```json
    {"T":300}
    ```

    offset defaults to 0; 16 names per page, next=-1 ends pagination. Includes unfinished drafts.

??? example "T301 · Create mission"

    ```json
    {"T":301,"name":"demo","intro":"introduction for this mission file."}
    ```

    name: 1–32 ASCII letters, digits, underscores or hyphens. intro: at most 96 UTF-8 bytes. Existing missions are not overwritten.

??? example "T302 · Read mission"

    ```json
    {"T":302,"name":"demo"}
    ```

    offset is a zero-based step offset; up to 8 steps per page, returns intro/steps/total/next.

??? example "T303 · Append mission step"

    ```json
    {"T":303,"name":"demo","json":"{\"T\":51,\"delay\":500}"}
    ```

    json is an escaped JSON string. Maximum 64 steps and 16 KB per file; no rid or T=300…399 inside a step.

??? example "T304 · Insert mission step"

    ```json
    {"T":304,"name":"demo","step":1,"json":"{\"T\":51,\"delay\":500}"}
    ```

    step is 1-based; insert before that step. json is an escaped JSON string.

??? example "T305 · Replace mission step"

    ```json
    {"T":305,"name":"demo","step":1,"json":"{\"T\":51,\"delay\":500}"}
    ```

    step is 1-based; replaces an existing step. json is an escaped JSON string.

??? example "T306 · Delete mission step"

    ```json
    {"T":306,"name":"demo","step":1}
    ```

    step is 1-based; deletes the specified step.

??? example "T307 · Run one mission step"

    ```json
    {"T":307,"name":"demo","step":1}
    ```

    step is 1-based; executes one saved step and may cause motion.

??? example "T308 · Run mission"

    ```json
    {"T":308,"name":"demo","interval":1000,"loop":1}
    ```

    interval: extra delay after each step, 0–60000 ms. loop: 1–10000 or -1 for infinite. T=0 exits the loop.

??? example "T309 · Delete mission"

    ```json
    {"T":309,"name":"demo"}
    ```

    Deletes a saved mission; cannot be undone.

??? example "T310 · Commit verified draft"

    ```json
    {"T":310,"source":"draft_upload","name":"demo","overwrite":false}
    ```

    source must start with draft_; name is the destination. Overwriting requires explicit overwrite:true.

## Configured arm control {#arm}

These presets require matching mechanism dimensions, servo IDs/types and zero references. They are not universal arm control. Four-axis arrays use base, shoulder, elbow, gripper order; angle commands use degrees and radian commands use radians. xyzg is [x,y,z,g], rbzg is [r,b,z,g], with positions in mm.

??? example "T130 · Read arm zero positions"

    ```json
    {"T":130}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T131 · Set arm zero positions"

    ```json
    {"T":131,"pos":[512,512,512,512]}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T132 · Read arm positions"

    ```json
    {"T":132}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T133 · Calibrate arm zeros at current pose"

    ```json
    {"T":133}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T134 · Arm joint angles"

    ```json
    {"T":134,"ang":[0,0,0,0]}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T135 · Arm joint radians"

    ```json
    {"T":135,"rad":[0,0,0,0]}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T136 · Arm XYZG target"

    ```json
    {"T":136,"xyzg":[260.5,0,122.38,50]}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T137 · Arm RBZG target"

    ```json
    {"T":137,"rbzg":[260.5,0,122.38,50]}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T138 · Arm smooth XYZG move"

    ```json
    {"T":138,"xyzg":[236.5,0,122.38,0],"spd":0.4}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T139 · Arm smooth RBZG move"

    ```json
    {"T":139,"rbzg":[236.5,0,122.38,0],"spd":0.4,"br":200}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T140 · Arm maximum joint speed"

    ```json
    {"T":140,"spd":1.2}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T141 · Read arm feedback radians"

    ```json
    {"T":141}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T142 · Read arm target radians"

    ```json
    {"T":142}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T143 · Read XYZG IK state"

    ```json
    {"T":143}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T144 · Read RBZG IK state"

    ```json
    {"T":144}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T145 · Arm periodic feedback"

    ```json
    {"T":145,"flag":0,"hz":10}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T146 · Arm continuous motion"

    ```json
    {"T":146,"flag":0,"axis":0,"delta":0.01}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

??? example "T147 · Arm manual calibration mode"

    ```json
    {"T":147}
    ```

    Only for arms matching firmware geometry, servo IDs and zeros; not a universal arm API. Arrays contain four ordered joints/coordinates.

## Compatible four-channel hub motors {#hub}

??? example "T180 · Four hub motor speeds"

    ```json
    {"T":180,"A":0,"B":0,"C":0,"D":0}
    ```

    A/B/C/D control four compatible hub motors; register value × 0.06 = rpm. Not a generic stepper command.

## Raw CAN frames and system maintenance {#system}

??? example "T501 · Send CAN frame"

    ```json
    {"T":501,"id":291,"ext":0,"data":[17,34,51]}
    ```

    CAN switch position; id is identifier, ext=0 standard/1 extended, data at most eight bytes 0–255; default 500 kbps.

??? example "T399 · Erase filesystem"

    ```json
    {"T":399}
    ```

    Erases all missions and filesystem configuration; does not restart automatically. Irreversible.

??? example "T600 · Restart controller"

    ```json
    {"T":600}
    ```

    Restarts immediately and disconnects; an execution reply may not arrive.

??? example "T601 · Erase NVS"

    ```json
    {"T":601}
    ```

    Erases NVS settings, separate from mission storage. Irreversible.

??? example "T602 · Erase filesystem"

    ```json
    {"T":602}
    ```

    Erases all missions and filesystem configuration; does not restart automatically. Irreversible.

<!-- Generated by tools/build_robocore_reference.py. -->
