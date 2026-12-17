---
title: xiaohongshu-cli 和 xhs-cli 有什么区别？排查同名 xhs 命令
description: xiaohongshu-cli 与本站 xhs-cli 都提供 xhs 命令。用 Windows PowerShell 或 macOS 终端检查可执行文件路径、安装来源和可用命令，解决教程与本机用法不一致的问题。
keywords: xiaohongshu-cli, 小红书命令行工具, xhs 命令, 命令行安装排查
date: 2026-12-18
---

输入 `xhs` 能运行，照着教程执行下一步却提示「命令或参数错误」，常见的原因是你和教程作者调用了不同的程序。**先查终端到底执行了哪个文件，再查这个文件支持什么操作。** 这两步能帮你判断该用哪份文档，也避免了反复安装。

## 包名、项目名和终端命令分别是什么

本文的 xiaohongshu-cli 指 jackwener 维护的 Python 项目。它的安装说明使用 `uv tool install xiaohongshu-cli` 或 `pipx install xiaohongshu-cli`，安装后的命令名是 `xhs`。该项目提供按业务任务组织的命令，例如直接按关键词搜索笔记。[xiaohongshu-cli 安装和命令说明](https://github.com/jackwener/xiaohongshu-cli)

本站对应 joohw 维护的 xhs-cli。Windows 和 macOS 客户端同样提供 `xhs` 命令。它读取浏览器当前页面，返回带引用的页面树，再由用户或 AI 助手选择下一步的操作。[xhs-cli 项目仓库](https://github.com/joohw/xhs-cli)

| 你看到的线索 | 应查阅的说明 |
| --- | --- |
| 使用 uv 或 pipx 安装了 xiaohongshu-cli | jackwener 的项目文档 |
| 使用桌面安装包，帮助中有 snapshot、fill、press | 本站的页面操作指南 |
| 需要填写 MCP 服务地址或列出工具 | [xiaohongshu-mcp 接入指南](/blog/xiaohongshu-mcp) |

## Windows 怎么查 xhs 的路径

在实际执行命令的 PowerShell 窗口中运行下面两行。第一行按名称查找命令，第二行列出系统路径中的匹配文件。

```powershell
Get-Command xhs -All | Select-Object CommandType, Source, Definition
where.exe xhs
```

如果第一行还显示了别名或函数，注意它们也可能影响 `xhs` 的解析。需要单独检查某个可执行文件时，可以用 PowerShell 的调用运算符 `&`，后面接加引号的完整文件路径和帮助参数。

## macOS 怎么确认当前终端用的是哪一份

```sh
type -a xhs
command -v xhs
```

第一条命令列出当前 shell 能识别的同名入口，第二条显示直接输入 `xhs` 时会命中哪一个。如果结果是一个文件路径，还可以用 `ls -l` 跟上该路径，查看它是否指向另一个文件。新装应用后，记得在新开的终端里复查。

## 为什么终端能用，AI 助手却报错

编辑器里的终端、独立终端和助手启动的子进程可能拥有不同的搜索路径。把同一组查询分别交给你自己和助手执行，对照两边第一条结果。如果路径不同，先指定目标程序的完整路径做一次只读测试，再决定是否需要调整终端配置。

确认使用本站版本后，运行 `xhs help`，再运行 `xhs snapshot`。看到当前网址和页面文字，就可以让助手根据节点引用继续操作。第一次上手可参照[用 Codex 和 Claude Code 查找笔记](/blog/xiaohongshu-ai-search)。
