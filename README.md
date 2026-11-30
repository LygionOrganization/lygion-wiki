# Lygion Wiki

Product documentation and developer wiki for Lygion Robotics hardware, modules, SDKs, and open-source robot projects.

## Overview

Lygion Wiki is the official documentation repository for Lygion Robotics products and developer resources.  
It provides technical documentation, getting-started guides, hardware usage instructions, SDK examples, and open-source project references for robotics developers, makers, educators, and system integrators.

This repository is built with [MkDocs](https://www.mkdocs.org/) and is intended to be maintained as a structured, version-controlled documentation site.

## Documentation Scope

- Bus devices and robot control modules
- Robot actuators, drivers, encoders, and motor modules
- Complete robot platforms and open-source robot projects
- Python / C++ SDKs and example programs
- Wiring, communication protocols, and configuration guides
- Product tutorials, FAQs, and troubleshooting notes

## Website

https://lygion.ai

## Local preview

From the repository root, run the following in PowerShell. If the `venv` directory does not exist yet, create it with `python -m venv venv`.

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m mkdocs serve
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser. MkDocs reloads the preview when you save changes under `docs/`. Press `Ctrl+C` in the terminal to stop the server. For later sessions, run only the `serve` command unless the dependencies have changed.
