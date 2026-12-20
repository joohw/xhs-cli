---
title: 怎么把 xhs-cli Skill 永久装进 Claude Code 和 Codex？不用每次粘贴
description: 对比单次对话粘贴与本地技能目录持久化两种方式，说明如何保存 xhs-cli SKILL.md、验证助手是否读到操作规范，以及排查找不到 xhs 命令的路径问题。
keywords: Claude Code Skill, Codex Skill, xhs-cli 配置, SKILL.md, 小红书 AI 助手
date: 2026-12-18
---

打开 [Skill 页面](/skill)，点击「复制安装指令」，把指令发给 Claude Code 或 Codex。助手会下载 [SKILL.md](/skills/xhs-cli/SKILL.md) 并保存到自己的技能目录，方便新会话继续使用。只想临时试一次，可以展开「查看 Skill 原文」，手动复制全文到当前对话。

## 两种交付方式怎么选

| 使用方式 | 适用场景 | 优点 | 需要注意的地方 |
| --- | --- | --- | --- |
| 对话内粘贴全文 | 首次试用或临时切换助手 | 不改本机文件，立刻生效 | 新开对话需要重新粘贴 |
| 写入本地技能目录 | 高频使用、固定工作区 | 每次启动自动按规范读取 | 需要与你当前使用的助手目录对应 |

无论采用哪一种方式，Skill 本身只负责告诉助手「先执行 `xhs snapshot`、按方括号引用点击或填写、发布前请求确认」，实际执行仍依赖本机终端能找到 `xhs`。

## 保存 SKILL.md 并做一次只读验证

从 [Skill 页面](/skill) 展开原文并点击「下载 SKILL.md」，或直接在终端下载后放进助手读取的 `xhs-cli/SKILL.md` 目录（不同助手的全局技能目录位置不同，请以你所用工具的当前文档为准；若只在单个仓库里使用，也可放在该项目约定的技能目录中）。

保存好之后，在新开的 Claude Code 或 Codex 对话里先做一次只读检查，确认两点：助手已经读到规范，且子进程能找到 `xhs`。

> 先确认你是否已经加载了 xhs-cli Skill 的操作规范，然后在本机执行 `xhs help` 和 `xhs snapshot`。只汇报当前浏览器的网址和可见的页面标题，不要点击或填写任何内容。

如果助手只列出了命令说明、却提示找不到 `xhs`，通常不是 Skill 没生效，而是助手子进程的环境变量和你的日常终端不同。

## 常见卡点排查

1. **助手还在猜旧命令**：在对话里明确提醒「只使用 `xhs help` 返回的 7 个页面操作命令」，或对照[如何辨认同名 xhs 命令](/blog/xiaohongshu-cli)确认当前命中的是不是同一个程序。
2. **终端能跑、助手报错**：按 [macOS 和 Windows 找不到 xhs 排查指南](/blog/xhs-cli-macos-windows-install) 核对安装后的终端路径与新开终端窗口。
3. **页面引用失效**：让助手重新执行 `xhs snapshot`，不要沿用上一轮的节点数字。

配置好持久化 Skill 后，就可以直接参照[用 Codex 和 Claude Code 搜索小红书笔记](/blog/xiaohongshu-ai-search)跑通第一轮结构化检索。
