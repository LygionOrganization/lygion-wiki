# Read the IMU in Rust

Install Rust 1.85 or newer with Cargo. Connect the IMU using the [TTL Adapter wiring guide](../ttl-adapter-a/power-and-wiring.md) and close other serial clients. These commands use the default serial feature of [FTServo_Rust](https://github.com/ftservo/FTServo_Rust/tree/master/examples/imu).

## Read orientation

```bash
git clone --branch master https://github.com/ftservo/FTServo_Rust.git
cd FTServo_Rust
cargo run --example imu-read_slfp -- COM7 1
```

After `--`, pass the serial port and IMU ID (factory value 1). On Linux, replace `COM7` with a port such as `/dev/ttyUSB0`. The examples default to 1000000 bps, 8N1. For a different baud rate set `FTSERVO_BAUD` to the decimal value. Turn the module and compare quaternion values. Press Ctrl+C to release the port between commands.

## Choose a reading

| Run from the repository root | Output |
| --- | --- |
| `cargo run --example imu-read_gyro -- COM7 1` | Raw words and signed angular rate counts |
| `cargo run --example imu-read_acc -- COM7 1` | Raw words and signed acceleration counts |
| `cargo run --example imu-sync_read -- COM7 1 10 11` | Quaternion and angular rate from IMU 1, feedback from HLS servos 10 and 11 |

The last example treats the first ID as the IMU and all remaining IDs as HLS servos. For one servo, pass just one servo ID. For `no response`, check the missing ID, wiring and baud rate. For `device error`, inspect the device status. The loop’s `failures` counter combines error types. Record expected and missing packets separately when measuring packet loss.

## Integrate with your project

Start with `Imu::new` and `read_quaternion` in [read_slfp.rs](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/read_slfp.rs). For several devices, see `sync_read_decoded` in [sync_read.rs](https://github.com/ftservo/FTServo_Rust/blob/master/examples/imu/sync_read.rs). Fetch valid samples by ID for the current round and skip missing replies instead of reusing stale readings. See [Registers and Sync Read](sync-read.md).

Next steps · [AI coding guide](ai-development.md)
