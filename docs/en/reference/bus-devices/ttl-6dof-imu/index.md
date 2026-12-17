# TTL 6DOF IMU

The TTL 6DOF IMU reports orientation as a quaternion, along with three-axis acceleration and angular rate. Connect it to the same TTL bus as Feetech HD, STS or HLS series servos to read body orientation and joint positions in one Sync Read cycle.

[View orientation in Python](python-quickstart.md){ .md-button .md-button--primary }
[Download STEP model](../../../../reference/bus-devices/ttl-6dof-imu/assets/TTL_6DOF_IMU.step){ .md-button download="TTL_6DOF_IMU.step" }
[Mounting and wiring](hardware.md){ .md-button }

[![TTL 6DOF IMU with a three-pin connector and four mounting holes](../../../../reference/bus-devices/ttl-6dof-imu/assets/hero.webp){ width="360" }](../../../../reference/bus-devices/ttl-6dof-imu/assets/hero.webp)

## First connection

To test one IMU, use a computer, a [TTL Adapter (A)](../ttl-adapter-a/index.md), a USB data cable and the supplied 5264-3P cable. Turn off power and check the power, ground and signal pins before connecting the module.

1. [Connect one IMU](hardware.md), then apply power. [Find the adapter’s serial port](../../../tutorials/find-serial-port.md) and note its name.
2. Start the [Python viewer](python-quickstart.md) with the factory settings of **ID 1 and 1 Mbps**. The window title should show the port and device ID.
3. Lift one edge of the board and lay it flat again. The 3D model and the roll or pitch plot should follow the movement.

Yaw is relative and drifts over time. Press `z` to zero the current pose in the viewer. This six-axis IMU cannot provide an absolute compass heading.

## Choose your setup

| Task | Guide |
| --- | --- |
| Display tilt or log a single reading | [Python integration](integration.md) |
| View an external IMU in a phone or desktop browser | [RoboCore S3 Web App](robocore-s3.md) |
| Read orientation, angular rate and acceleration in Rust | [Rust examples](rust.md) |
| Read servos and IMUs on the same bus | [Sync Read rates and register map](sync-read.md) |
| Add a display or logger with an AI coding tool | [Prepare examples and verify readings](ai-development.md) |

## Hardware specifications

| Item | Specification |
| --- | --- |
| Sensor | LSM6DSV16XTR |
| Board dimensions | 14 × 14 mm, 5.2 mm high including the connector |
| Bare board weight | 0.7 g |
| Mounting holes | Four holes, 2 mm diameter, 10 × 10 mm center spacing |
| Supply voltage | 5–28 V DC |
| TTL logic level | 3.3 V |
| Current draw | Less than 10 mA |
| Module connector | SH1.0-3P |
| [Included cables](hardware.md) | One SH1.0-3P to 5264-3P and one SH1.0-3P to AMP2.0-3P, 200 mm each |

## Configuration and output

| Item | Specification |
| --- | --- |
| Device ID | 0–253, factory ID 1 |
| Configuration | Settings saved with the [FD utility](../../../tutorials/fd-tool.md) persist after power-off |
| Baud rates (bps) | 1000000 (default), 500000, 250000, 128000, 115200, 76800, 57600, 38400 |
| Bus | Shares a bus with LYGION TTL devices and other IMUs. Supports [Sync Read](sync-read.md) with Feetech HD, STS and HLS series TTL servos |
| Accelerometer ranges | ±2, ±4, ±8, ±16 g |
| Gyroscope ranges | ±1000, ±2000, ±4000 °/s |
| Data | Three-axis acceleration and angular rate, 16-bit raw counts per axis. The module supplies quaternion X, Y and Z. The SDK reconstructs W |

See the [Feetech Rust SDK register definitions](https://github.com/ftservo/FTServo_Rust/blob/master/src/imu.rs) for range settings. Check the active range and scale factor before converting raw counts into physical units.
