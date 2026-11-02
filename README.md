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

## Language selection

The neutral homepage chooses Simplified Chinese for `zh-CN`, `zh-SG` and `zh-Hans` browser preferences; other browser languages start in English. A manual language-menu selection takes priority and is remembered on this site. Direct links to Chinese or English documentation keep their URL language.

Language links carry an explicit selection marker so switching also works when browser storage is unavailable. The destination consumes this marker without dropping other query parameters or fragments. The language-picker click handler preserves the translated page URL instead of allowing the theme to remap it through its sitemap. Canonical and alternate metadata URLs stay unchanged.

Run the dependency-free regression test with Node.js:

```powershell
node tests/language-redirect.test.cjs
```

Browser tests require Playwright and Chrome/Chromium. Set `CHROME_PATH` to override the Windows Chrome default. After strict builds, test both deployment paths:

```powershell
.venv/Scripts/python.exe -m mkdocs build --strict --site-dir site-aliyun
node tests/language-switch.browser.cjs site-aliyun /
.venv/Scripts/python.exe -m mkdocs build -f mkdocs.github-pages.yml --strict --site-dir site-github-pages
node tests/language-switch.browser.cjs site-github-pages /lygion-wiki/
```
