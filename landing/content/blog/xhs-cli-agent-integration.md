---
title: 让 Agent 使用页面操作
description: 将 xhs-cli Skill 与终端命令交给 AI 助手，基于页面树节点引用执行点击和填写，遇到扫码、验证码或确认时交接给用户。
keywords: xhs-cli Skill, AI 助手集成, 页面节点引用, 人工交接
date: 2026-12-18
updated: 2026-12-18
---

给 Agent 提供 [xhs-cli Skill](/skill) 和终端命令入口。每个步骤从 `xhs snapshot` 或上一步返回的树选取目标。引用仅适用于对应页面与节点。

## 执行与交接

先核对 URL 和节点名称，再执行点击或填写。遇到扫码、验证码或人工确认时停止操作并交给用户。用户完成后，重新读取页面。
