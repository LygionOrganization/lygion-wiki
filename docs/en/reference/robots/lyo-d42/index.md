# Lyo-D42 mobile chassis guide

![Lyo-D42 mobile chassis with two top mounting rails](assets/MAIN.webp)

For your first test, connect your phone to the chassis access point. Raise the drive wheels, open the driving page, and check that both wheels turn slowly and stop. [Test chassis movement with your phone](quickstart.md)

To write your own control program, use a computer or onboard SBC as the host. Connect over USB CDC or CAN and start with the [host examples](examples.md).

## What equipment do I have?

| Equipment and goal | Connection | What you can do |
| --- | --- | --- |
| Phone or laptop for the first test | Join the chassis Wi-Fi access point (AP) | [Open the driving page and test movement and stopping](quickstart.md) |
| A nearby router for LAN testing | Join its 2.4 GHz Wi-Fi in station mode (STA) | [Drive the chassis from a device on the same LAN](wifi.md) |
| Computer or SBC with a USB port | Connect a data cable to the chassis USB port | [Read status and control the chassis in Python](usb-cdc.md) |
| Linux host with a CAN interface | Connect a CAN adapter or onboard transceiver to the chassis | [Verify a reply and test movement](can.md) |
| Host and USB camera for driving with video | Connect the camera to the host, then connect the host to the chassis over USB CDC or CAN | [Run teleop_example to drive from a browser with live video](teleop-example.md) |

Connect directly to the chassis access point for a bench test. If you have a router, put the chassis and your phone or computer on the same LAN to reach the driving page. Before mounting an onboard host, check its power requirements. The top power contacts expose the 5S battery voltage. If the host needs a regulated supply, size a DC–DC converter for its input voltage and peak load. See [Power and interfaces](hardware.md).

For chassis dimensions, mounting drawings, and downloads, see [Mechanical integration](mechanical.md). To write a program or find the SDKs, see [Host development](host.md). For help with faults, see [Troubleshooting](faq.md).
