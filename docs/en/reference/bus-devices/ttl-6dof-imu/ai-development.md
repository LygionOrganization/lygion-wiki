# Integrate the IMU with an AI coding tool

Run a working example first. Open your project and the SDK in the coding tool’s workspace. Describe your device, where the readings should go and the command you ran. The tool can then use your project structure and serial settings.

## Files to include

| Setup | Download and reference files |
| --- | --- |
| Python and TTL Adapter | [Python SDK and examples](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip). Keep `scservo_sdk/`, `imu/read_slfp.py`, `imu/slfp_viewer.py` and the [single-frame reader](integration.md) |
| RoboCore S3 | [Web App instructions](robocore-s3.md) and an actual `T=751` reply. Reuse the controller’s JSON interface |
| Rust | [Rust SDK and examples](https://github.com/ftservo/FTServo_Rust/archive/refs/heads/master.zip). Include `Cargo.toml`, `src/`, `examples/common/` and `examples/imu/` |

Point to the existing serial manager and display files. Share only relevant project files and remove secrets and network passwords.

## Add a gimbal tilt display

Substitute your own device for the gimbal. Include the actual port, ID, baud rate and output from the working example.

```text
I’m building a camera gimbal. Read FTServo_Python and imu/read_slfp.py in my workspace. Add roll and pitch from the TTL 6DOF IMU to the existing display. Make the port and ID configurable. Start with read-only access, show “Offline” on communication loss and leave the servos idle. Tell me how to run and test it.
```

For a project without a display, try “Log host time, ID, roll and pitch to CSV on each successful read. Record errors separately and skip stale readings.”

## Log body orientation and joint position together

```text
My Microduck uses Feetech HD1910 servos and a TTL 6DOF IMU on ID 1 (replace with the actual ID). Inspect the servo code and reuse the existing serial connection and read loop. Refer to imu/sync_read.py in Python or examples/imu/sync_read.rs in Rust. Check the HD1910 feedback table first. If information is missing, list the fields you need from me instead of assuming HLS scaling.

Start with read-only logging. Record the cycle number, host receive time, device IDs, body quaternion and joint positions for each cycle. Flag missing IDs without reusing earlier readings. Keep motion control unchanged and do not start movement. Include simulated tests and hardware checks.
```

## Review the changes

1. Check quaternion order, degrees versus radians and sensor axes against the [register map](sync-read.md) and mounting orientation. Require a documented scale factor before reporting raw counts in physical units.
2. Rotate the controller and external module separately to check which device is being read. Use an unused ID to check that stale samples never enter the control loop.
3. Ask for changed files, run commands, completed tests and remaining hardware checks. Verify readings at rest before enabling control.
