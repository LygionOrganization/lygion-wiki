"""Read-only TTL 6DOF IMU example. Place beside FTServo_Python/scservo_sdk/."""
import argparse
import json
import math
import time

from scservo_sdk import COMM_SUCCESS, PortHandler
from scservo_sdk.imu import imu as Imu


def read_pose(reader, device_id):
    """Read one pose using an existing SDK handler. Raises on invalid data."""
    if not 0 <= device_id <= 253:
        raise ValueError("Expected a unicast device ID (0..253)")
    qx, qy, qz, w, result, error = reader.readSlfp(device_id)
    received = time.monotonic_ns()
    if result != COMM_SUCCESS:
        raise OSError(f"IMU {device_id}: {reader.getTxRxResult(result)} ({result})")
    if error:
        raise OSError(f"IMU {device_id}: device error {error}")

    x, y, z = map(reader.scs_halffloat, (qx, qy, qz))
    # W is already decoded. Allow small binary16 rounding errors near 180 degrees.
    norm = math.sqrt(x*x + y*y + z*z + w*w)
    if not math.isfinite(norm) or abs(norm - 1) > 0.01:
        raise ValueError("Invalid quaternion")
    x, y, z, w = (v / norm for v in (x, y, z, w))
    roll = math.atan2(2 * (w*x + y*z), 1 - 2 * (x*x + y*y))
    pitch = math.asin(max(-1, min(1, 2 * (w*y - z*x))))
    return {
        "id": device_id,
        "host_rx_ns": received,
        "quaternion_xyzw": [x, y, z, w],
        "roll_deg": math.degrees(roll),
        "pitch_deg": math.degrees(pitch),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", required=True)
    parser.add_argument("--id", type=int, required=True)
    parser.add_argument("--baud", type=int, default=1000000)
    args = parser.parse_args()
    port = PortHandler(args.port)
    try:
        if not port.setBaudRate(args.baud):
            raise ValueError(f"Unsupported baud rate: {args.baud}")
        print(json.dumps(read_pose(Imu(port), args.id), allow_nan=False))
    except (OSError, ValueError) as exc:
        parser.exit(1, f"{exc}\n")
    finally:
        if port.is_open:
            port.closePort()


if __name__ == "__main__":
    main()
