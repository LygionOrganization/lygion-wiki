# TTL 6DOF IMU

To see orientation on a computer, connect the 14 × 14 mm six-axis IMU through a [TTL Adapter (A)](../ttl-adapter-a/index.md). No servo or robot controller is required. Run the Python viewer and turn the module to watch the 3D model and angle plots respond.

[Open the Python viewer](python-quickstart.md){ .md-button .md-button--primary }
[Read one frame in your project](integration.md){ .md-button }

[![Simulated orientation, angle plots and quaternion in the Feetech Python viewer](../../../../reference/bus-devices/ttl-6dof-imu/assets/viewer-demo.png)](../../../../reference/bus-devices/ttl-6dof-imu/assets/viewer-demo.png)

This screenshot uses simulated data from the Feetech viewer’s `--demo` mode. For live data, omit that flag and specify the port and device ID.

## Choose your setup

| Setup | Guide |
| --- | --- |
| Computer and TTL Adapter | [Read orientation, acceleration and angular rate in Python](python-quickstart.md) |
| Add a tilt display or log data to CSV | [Read one frame in your project](integration.md) · [AI coding guide](ai-development.md) |
| Existing RoboCore S3 | [View the external IMU in a phone or desktop browser](robocore-s3.md) |
| Rust project | [Run four examples with Cargo](rust.md) |
| Servos sharing the IMU bus | [Sync Read rates and register map](sync-read.md) |

## First connection

Factory settings are **ID 1 and 1 Mbps**. Connect the IMU on its own first. If a servo already uses ID 1, assign an unused ID with the [FD utility](../../../tutorials/fd-tool.md) and scan again before joining the shared bus. Each device needs a unique ID and the same baud rate. Settings saved in FD persist after power-off.

The supply is **5–28 V DC** and TTL logic is **3.3 V**. With power off, check the connector pinout and identify supply, ground and signal. A shared supply must meet every connected device’s requirements. See [Power and wiring](../../../tutorials/power-and-wiring-basics.md).

## Hardware and mounting

| Item | Specification |
| --- | --- |
| Sensor | LSM6DSV16XTR |
| Size and weight | 14 × 14 mm, 5.2 mm high including connector, 0.7 g without cables |
| Mounting holes | 10 × 10 mm spacing, 2 mm diameter |
| Current draw | Less than 10 mA |
| Module connector | SH1.0-3P |
| Included cables | One SH1.0-3P to 5264-3P and one SH1.0-3P to AMP2.0-3P, 200 mm each |

## Configuration and output

| Item | Specification |
| --- | --- |
| Device ID | 0–253, factory ID 1 |
| Baud rates (bps) | 1000000 (default), 500000, 250000, 128000, 115200, 76800, 57600, 38400 |
| Bus | Shares a bus with LYGION TTL devices and other IMUs. Supports [Sync Read](sync-read.md) with Feetech HD, STS and HLS series TTL servos |
| Accelerometer ranges | ±2, ±4, ±8, ±16 g |
| Gyroscope ranges | ±1000, ±2000, ±4000 °/s |
| Data | Three-axis acceleration and angular rate, 16 bits per axis. The module supplies quaternion X, Y and Z. The SDK reconstructs W |

See the [Feetech Rust SDK register definitions](https://github.com/ftservo/FTServo_Rust/blob/master/src/imu.rs) for range settings. Check the active range and scale factor before converting raw counts into physical units.

## Choosing a reading

Use roll and pitch for tilt and the gyroscope for rotation rate. Relative yaw drifts over time and cannot provide an absolute compass heading. To compare motion at two points, use different device IDs and align the modules or transform their axes in software.
