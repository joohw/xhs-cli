---
title: macOS 和 Windows 安装 xhs-cli 后提示「找不到 xhs」怎么办？
description: 针对 Windows 与 macOS 安装 xhs-cli 客户端后终端提示找不到 xhs 的常见原因，提供重启终端、应用程序授权安装与路径核对步骤。
keywords: xhs-cli 安装, macOS 终端命令, Windows PATH, 找不到 xhs, 安装排查
date: 2026-12-18
---

安装完成却在终端里提示「找不到 `xhs`」或无法识别命令，最常见的原因有两个：**当前终端窗口是在安装前打开的**，或者 **macOS 还没有从「应用程序」里打开一次客户端并完成终端命令安装**。先按系统做下面两步检查，通常不需要重装。

## 先对照安装后的必做动作

| 系统 | 正确安装方式 | 常见遗漏动作 |
| --- | --- | --- |
| Windows x64 | 运行 `XhsCLI-win-x64.exe` 安装包 | 安装后沿用了旧终端，没有重新打开终端 |
| macOS（Apple 芯片 / Intel） | 打开 `.dmg`，将应用拖入「应用程序」 | 直接在磁盘映像里运行，或未在首次启动时按提示安装终端命令 |

注意区分安装包来源：如果你之前用 `uv` 或 `pipx` 安装过名为 `xiaohongshu-cli` 的 Python 工具，系统里也可能存在一个同名 `xhs`。遇到命令参数对不上时，先看[两个同名 xhs 命令的区别与排查](/blog/xiaohongshu-cli)。

## 在终端里核对命令是否就位

新开一个终端窗口（不要复用安装前开着的标签页），先执行下面对应系统的检查命令。

Windows PowerShell：

```powershell
Get-Command xhs -All | Select-Object CommandType, Source, Definition
xhs help
```

macOS 终端（zsh / bash）：

```sh
command -v xhs
xhs help
```

如果 `xhs help` 正常输出 `snapshot`、`open`、`click`、`drag`、`fill`、`press`、`scroll` 等页面操作，说明终端入口已经就绪。

## 为什么系统终端能用，编辑器或 AI 助手却报错

VS Code、Cursor 等编辑器内置终端或 AI 助手启动的子进程，有时不会立刻继承刚刚更新的用户环境变量。遇到这种情况：

1. 完全重启一次编辑器或 AI 助手桌面端，让它重新读取最新的系统环境。
2. 如果仍提示找不到，先用系统自带的 PowerShell 或终端执行 `xhs snapshot` 确认功能正常，再在助手里核对它当前读取到的可执行文件路径。

命令通畅后，就可以继续阅读[第一次读取小红书页面](/blog/xhs-cli-automation-intro)，或者把 [xhs-cli Skill](/skill) 交给助手开始操作。
