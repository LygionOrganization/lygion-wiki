# TTL 6DOF IMU mounting and wiring

[Download STEP model](../../../../reference/bus-devices/ttl-6dof-imu/assets/TTL_6DOF_IMU.step){ .md-button .md-button--primary download="TTL_6DOF_IMU.step" }
[Open dimension drawing](../../../../reference/bus-devices/ttl-6dof-imu/assets/dimensions-en.webp){ .md-button }

## Check the mounting dimensions and axes

The board measures **14 × 14 mm** and is **5.2 mm** high including the connector. The four **2 mm** holes are spaced **10 mm** center to center in each direction. Leave clearance for the plug and cable.

[![Front and back views with mounting dimensions](../../../../reference/bus-devices/ttl-6dof-imu/assets/dimensions-en.webp)](../../../../reference/bus-devices/ttl-6dof-imu/assets/dimensions-en.webp)

Check the X, Y and Z markings on the back of the board. When comparing two IMUs, align their axes or transform both readings into the same coordinate frame in software.

## Choose a cable

Connect the SH1.0-3P end to the IMU. Choose the other end to match the device below. Both supplied cables are 200 mm long.

| Other end | Example devices |
| --- | --- |
| 5264-3P | [TTL Adapter (A)](../ttl-adapter-a/power-and-wiring.md), Feetech STS3215 |
| AMP2.0-3P | Feetech HD1910 |

[![TTL 6DOF IMU with both supplied cables](../../../../reference/bus-devices/ttl-6dof-imu/assets/kit.webp){ width="500" loading="lazy" }](../../../../reference/bus-devices/ttl-6dof-imu/assets/kit.webp)

## Join an existing TTL bus

!!! warning "Check the shared supply voltage"
    The IMU accepts **5–28 V DC** and uses **3.3 V** TTL logic. The supply must meet the voltage requirements of every connected device. See [Power and wiring](../../../tutorials/power-and-wiring-basics.md).

1. With power off, connect only the IMU to the adapter. Check the pinout, apply power and scan with the [FD utility](../../../tutorials/fd-tool.md). A new module should appear as ID 1 at 1 Mbps.
2. If the IMU’s ID is already in use, assign an unused ID. Match the bus baud rate and scan again at that rate to confirm the ID. The settings persist after power-off.
3. Power down, connect the IMU to the servo bus and restore power. Scan again and check that the IMU and each servo appear with distinct IDs.
4. Close FD and run a [Sync Read example](sync-read.md). Check for an IMU quaternion and servo position feedback in the same cycle.

The photos show Microduck and a close-up of the IMU connected to an HD1910 servo with the AMP2.0-3P cable. Select either photo to enlarge it.

[![Microduck bipedal robot](../../../../reference/bus-devices/ttl-6dof-imu/assets/microduck.webp){ width="230" loading="lazy" }](../../../../reference/bus-devices/ttl-6dof-imu/assets/microduck.webp)
[![TTL 6DOF IMU connected to an HD1910 servo on Microduck](../../../../reference/bus-devices/ttl-6dof-imu/assets/duck-bus.webp){ width="332" loading="lazy" }](../../../../reference/bus-devices/ttl-6dof-imu/assets/duck-bus.webp)
