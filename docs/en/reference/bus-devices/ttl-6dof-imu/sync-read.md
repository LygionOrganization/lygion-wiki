# Sync Read and register map

## Two device types in one request

The Feetech [Python](https://github.com/ftservo/FTServo_Python/blob/main/imu/sync_read.py) · [Rust](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/sync_read.rs) examples send a single Sync Read request (`0x82`) for **15 bytes per ID starting at address 56**. Devices reply in sequence. Decode each response by ID.

[Connect the IMU and servos](hardware.md) with unique IDs and a common baud rate. Choose one example below and substitute your port and IDs. The examples use IMU 1 and HLS servos 10 and 11.

- **Python** — Set the port, `IMU_ID = 1` and `SERVO_IDS = (10, 11)` in `imu/sync_read.py`. For one servo use `(10,)`. Run `python imu/sync_read.py`.
- **Rust** — Run `cargo run --example imu-sync_read -- COM7 1 10 11` from the repository root. The first ID identifies the IMU and the remaining IDs identify HLS servos.

Check for a reply from each device in the same cycle. The IMU returns a quaternion and angular rate. Servo feedback includes position. **Acceleration starts at address 71**, outside the 56–70 block. Use the separate `read_acc` example.

## Sync Read rates

Measured at the default **1 Mbps**. The device count includes every ID in the request. Packet loss was below **0.03%** in communication tests.

| Devices per request | Sync Read rate |
| --- | ---: |
| Up to 5 | 1100 Hz |
| 10 | 600 Hz |
| 15 | 420 Hz |
| 20 | 320 Hz |

These rates count complete bus transactions per second. The Feetech examples pace their output at 50 Hz for readability. Consecutive reads may return the same register values.

## Sharing the bus with servos and multiple IMUs

Feetech HD, STS and HLS series TTL servos support Sync Read with this IMU. A [Microduck](https://github.com/pollen-robotics/microduck) with HD1910 servos can read torso orientation and joint positions in one cycle. The examples above decode HLS servo feedback. Use the corresponding feedback map for other models.

Both examples recognize one IMU ID. For multiple IMUs, use a set of sensor IDs and decode each separately. Adding a second IMU to the servo list would interpret its data as servo feedback.

## IMU feedback addresses

The [Python SDK register definitions](https://github.com/ftservo/FTServo_Python/blob/main/scservo_sdk/imu.py) use decimal addresses and little-endian words.

| Field | X / Y / Z start addresses | Read range | Encoding |
| --- | --- | --- | --- |
| Quaternion QX, QY, QZ | 56 / 58 / 60 | 56–61 | binary16 half float per axis |
| Angular rate WX, WY, WZ | 62 / 65 / 68 | 62–69 | 16-bit sign-magnitude per axis |
| Acceleration AX, AY, AZ | 71 / 74 / 77 | 71–78 | 16-bit sign-magnitude per axis |

The SDK reconstructs nonnegative W as `sqrt(max(0, 1 - x² - y² - z²))`. For angular rate and acceleration take two bytes per axis, advancing three bytes between axes. Python uses `scs_tohost(raw, 15)` for signed counts. Check the range and scale factor before converting to °/s or g.

## Range settings

The [Feetech Rust SDK](https://github.com/ftservo/FTServo_Rust/blob/master/src/imu.rs) defines these settings. Use the [FD utility](../../../tutorials/fd-tool.md) to configure the module. Saved settings persist after power-off.

| Address | Parameter | Setting and full scale |
| --- | --- | --- |
| 11 | Gyroscope | 0 → ±4000 °/s, 1 → ±2000 °/s, 2 → ±1000 °/s |
| 12 | Accelerometer | 0 → ±16 g, 1 → ±8 g, 2 → ±4 g, 3 → ±2 g |

Other useful addresses include model (3–4), ID (5), baud rate (6) and write lock (55).

Next steps · [AI coding guide](ai-development.md)
