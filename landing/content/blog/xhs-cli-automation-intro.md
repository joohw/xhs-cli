---
title: 第一次读取小红书页面
description: 安装匹配系统与架构的 xhs-cli 客户端，运行 xhs snapshot 读取第一棵小红书页面树，识别节点引用并执行点击。
keywords: xhs snapshot, xhs open, xhs click, 小红书页面树, xhs-cli 上手
date: 2026-12-18
updated: 2026-12-18
---

安装与你的操作系统和处理器匹配的安装包，重新打开终端并执行 `xhs snapshot`。第一行是 URL，随后是页面元素。如果当前标签页尚未打开小红书，可执行 `xhs open https://www.xiaohongshu.com/`。

## 识别节点

找到名称与你的目标相符的链接或按钮。方括号内的数字是节点引用，调用 `xhs click <ref>` 时只传数字。操作返回的新树会告诉你页面是否发生变化。
