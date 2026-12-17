# Python viewer and data collection

## 1. Try the viewer on a computer

Use Python 3 with a desktop display. Download the complete [FTServo_Python ZIP](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip) so that `imu/` and `scservo_sdk/` remain side by side. With Git, run the following commands. If using a ZIP, extract it, open a terminal in the folder containing both directories and start at line three.

```bash
git clone --branch main https://github.com/ftservo/FTServo_Python.git
cd FTServo_Python
python -m pip install pyserial numpy matplotlib
python imu/slfp_viewer.py --demo
```

The `[DEMO]` title identifies simulated data. Look for the 3D model on the left and angle plots and quaternion on the right. Close this window before connecting hardware. The terminal-only scripts below require just `pyserial`.

[![Simulated orientation, angle plots and quaternion in the Feetech Python viewer](../../../../reference/bus-devices/ttl-6dof-imu/assets/viewer-demo.png)](../../../../reference/bus-devices/ttl-6dof-imu/assets/viewer-demo.png)

## 2. Connect the TTL Adapter

[![Connector markings on the front and X, Y and Z axes on the back](../../../../reference/bus-devices/ttl-6dof-imu/assets/board.webp){ width="520" loading="lazy" }](../../../../reference/bus-devices/ttl-6dof-imu/assets/board.webp)

Check the markings next to the connector in the left photo. The `−` pin is ground, `+` is supply voltage and `S` is the TTL signal. The right photo shows the X, Y and Z axes on the back.

1. With power off, connect the IMU to the [TTL bus side of TTL Adapter (A)](../ttl-adapter-a/power-and-wiring.md) and use a USB data cable to the computer. Use the included SH1.0-3P to 5264-3P cable. Start with one IMU. If using external power, check both the adapter input (5–25.2 V DC) and the IMU supply range (5–28 V DC).
2. [Find the port](../../../tutorials/find-serial-port.md), baud rate and ID. If needed, scan with the [FD utility](../../../tutorials/fd-tool.md). Close other applications using the port.
3. Run this from the same folder. Replace `COM7` with your port, such as `/dev/ttyUSB0` on Linux, and set `--id` and `--baud` to match the module.

```bash
python imu/slfp_viewer.py --port COM7 --id 1 --baud 1000000
```

Check that the title shows your port and ID. Lift one edge of the module, then lay it flat. Watch the model and roll and pitch plots respond. Press `z` to use the current pose as a reference. Alternatively, append `--zero-on-start` and hold the module still for about one second after startup. This reference affects only the viewer.

## 3. Read the data in code

For roll and pitch in an existing application, [download the single-frame reader](integration.md). No plotting library is needed.

Close the viewer first. For a factory-configured module set `IMU_ID = 1` in the script. Edit `PortHandler(...)`, `IMU_ID` and `setBaudRate(...)` in each script to match your device. These scripts do not accept the viewer’s command-line options.

| Command | SDK call | What to check |
| --- | --- | --- |
| `python imu/read_slfp.py` | `readSlfp(id)` | Raw and decoded QX, QY and QZ, plus reconstructed QW |
| `python imu/read_gyro.py` | `readGyro(id)` | Watch WX, WY and WZ while rotating. Reverse direction and compare the signed values |
| `python imu/read_acc.py` | `readAcc(id)` | Change orientation and compare the signed AX, AY and AZ counts |
| `python imu/sync_read.py` | `GroupSyncRead` | Set servo IDs and [decode each reply by device type](sync-read.md) |

Press Ctrl+C to stop each loop. The examples target 20 ms per cycle (50 Hz). The example sets this polling interval in software. See [measured bus Sync Read rates](sync-read.md).

The module supports 76800 bps, but the current [Feetech Python serial handler](https://github.com/ftservo/FTServo_Python/blob/main/scservo_sdk/port_handler.py) omits that rate from its list. Use the default 1 Mbps with the stock examples.

## Troubleshooting

- If the model moves by itself, check for `[DEMO]` in the title.
- For import errors, use the same Python interpreter for installation and execution and keep the local SDK intact.
- For missing ports or timeouts, check the USB data cable, other serial clients, power, pinout, ID and baud rate. Verify one IMU before adding other devices.

Next steps · [AI coding guide](ai-development.md)
