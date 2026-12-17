# Live orientation with RoboCore S3

If you already use RoboCore S3, open its ESP32-S3 Web App to view an external IMU without a separate USB to TTL adapter. For a direct computer connection see the [Python viewer](python-quickstart.md).

## Open the external IMU panel

1. Follow the [RoboCore S3 quick start](../robocore-s3/quickstart.md) to attach the antenna and connect one TTL 6DOF IMU with power off. Powered bus outputs follow the controller input voltage. Verify that the bus supply is within 5–28 V DC before powering the module.
2. Join the controller hotspot, normally `Robot` with password `12345678`. Open `http://192.168.4.1` or the current address if the network settings have changed.
3. Scan under **Bus devices** and check that baud rates match. Open **TTL 6DOF IMU** and enter the detected ID (factory ID 1). The separate **Onboard IMU** page shows the controller’s QMI8658A.
4. Choose **Read once** and check acceleration, angular rate and quaternion. Select **Start live view**. Hold the controller still and rotate just the external module. The 3D model should follow it.
5. **Zero heading** sets a relative yaw reference. Switching pages or hiding the tab stops polling. If the model freezes, check feedback status and wiring before restarting live view.

If the **TTL 6DOF IMU** panel is missing, check that your [firmware](../robocore-s3/firmware.md) includes the [external IMU panel](https://github.com/LygionOrganization/robocore_s3/blob/main/web/index.html).

## Request one JSON reading

Pause live view and send this in JSON tools, using the factory ID 1. Substitute the actual ID if it has changed.

```json
{"T":751,"id":1}
```

Check `ok`, `T` and `id`. Both `accel_raw` and `gyro_raw` contain three signed counts. The order of `quaternion_xyzw` is X, Y, Z, W.

## Multiple IMUs

For duplicate IDs, connect one IMU at a time and use the ID change control (`T=750`) to assign an unused ID. This firmware accepts 0–253 and requires different old and new IDs. Scan after each change before adding another module. If a write fails, rescan before retrying.

Next steps · [AI coding guide](ai-development.md)
