# Use orientation data in a Python project

Once the [viewer](python-quickstart.md) follows the module, feed the readings into your display, logger or controller. This example only reads orientation. It does not change settings or command servos.

## Read one frame

1. Reuse your Feetech Python checkout or [download the SDK and examples (ZIP)](https://github.com/ftservo/FTServo_Python/archive/refs/heads/main.zip). Locate the extracted folder containing both `imu/` and `scservo_sdk/`.
2. [Download ttl_pose.py](../../../../reference/bus-devices/ttl-6dof-imu/assets/ttl_pose.py){ download="ttl_pose.py" } and save it beside the `scservo_sdk/` folder. Close the viewer and other serial clients.
3. Open a terminal there. Replace `COM7` with your port. Use the factory ID 1 or the ID you configured. For a different bus rate append `--baud` and the rate in bps.

```bash
python -m pip install pyserial
python ttl_pose.py --port COM7 --id 1
```

A successful read prints one JSON line and releases the port. Lift one edge of the module and run the command again to compare the results. Only pyserial is required for this script.

| Field | How to use it |
| --- | --- |
| `id` | Identifies the IMU. Keep this field when logging several devices |
| `host_rx_ns` | Monotonic host time in ns after the read. Use differences to track read intervals, not sensor sampling time |
| `quaternion_xyzw` | Normalized quaternion. The SDK reconstructs W and the script decodes X, Y and Z. Reorder for a library expecting WXYZ |
| `roll_deg`, `pitch_deg` | Roll and pitch in degrees using ZYX rotation order, in the mounted sensor frame |

## Share the existing serial connection

Keep `ttl_pose.py` and `scservo_sdk/` on your import path. This snippet assumes an open Feetech SDK port named `port`. Create the reader once, call `update_display(device_id)` from your existing bus task and pass the returned string to the display.

```python
from scservo_sdk.imu import imu as Imu
from ttl_pose import read_pose

# port is the project's open scservo_sdk.PortHandler
reader = Imu(port)

def update_display(device_id):
    try:
        pose = read_pose(reader, device_id)
    except (OSError, ValueError) as exc:
        return f"Offline: {exc}"
    return f"Roll {pose['roll_deg']:.1f}°   Pitch {pose['pitch_deg']:.1f}°"
```

Serialize requests in one task so that two readers never compete for the same replies. Reads may block until timeout. In a GUI, read in a worker and pass results to the UI thread. If you already run servo Sync Read, [decode the same batch](sync-read.md) instead of issuing a second request with `read_pose`.

## Verify the integration

- **Axes**. Start flat, then raise the front and right edges separately. Check signs against the mounting orientation and transform to the body frame if needed.
- **Lost feedback**. Test with a known unused ID. Mark the reading unavailable and skip stale samples in the log. Restore the actual ID and verify recovery.
- **Multiple IMUs**. Call `read_pose(reader, id_a)` and `read_pose(reader, id_b)` using one reader. Rotate only one module and check its ID. These calls are sequential.

For plots, CSV logging or feedback from multiple devices, use the [AI coding prompts](ai-development.md).
