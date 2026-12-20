# xhs-cli

通过终端读取并操作当前小红书页面。Windows 和 macOS 安装包可从 [GitHub Releases](https://github.com/joohw/xhs-cli/releases/latest) 下载。

Windows 首次安装可选择空目录。安装完成后可从桌面或开始菜单打开「XHS CLI」，复用当前账号的浏览器会话。使用命令前请重新打开终端。升级默认沿用原目录，换目录前请先卸载，账号和浏览器数据会保留。

macOS 将应用拖入「应用程序」并打开一次，按提示安装终端命令。

## 页面操作

| 命令 | 作用 |
| --- | --- |
| `xhs snapshot` | 输出当前页面 URL 和可访问性树 |
| `xhs open <url>` | 在当前标签页打开 HTTP 或 HTTPS 地址 |
| `xhs click <ref>` | 点击节点 |
| `xhs drag <from> <to>` | 拖拽两个可见节点引用或两个视口坐标，例如 `xhs drag "[100,80]" "[300,80]"` |
| `xhs fill <ref> <text>` | 替换输入框文本 |
| `xhs press <key>` | 按键，例如 Enter、Tab 或 Escape |
| `xhs scroll <pixels>` | 垂直滚动，负数向上 |

运行 `xhs help` 查看用法。先运行 `xhs open https://www.xiaohongshu.com/`，从输出中找到搜索框，将方括号内的数字传给 `xhs fill`，然后运行 `xhs press Enter`。每一步都会返回页面树。节点过期时运行 `xhs snapshot` 重新定位。登录、扫码和验证码在浏览器里完成，命令结束时保留窗口和登录态。

Agent 的页面操作说明见 [Skill](landing/public/skills/xhs-cli/SKILL.md)。

点击、拖拽和滚动时，普通网页会显示操作指针。

## 更新

浏览器启动时在后台检查扩展更新，下一次启动时加载验签通过的新版扩展。更新日志位于 `~/.xhs-cli/.cache/extension/update.log`。CLI、浏览器和启动器随安装包升级。维护者参见[发布说明](docs/releases.md)。

## 本地开发

使用 Node.js 22.4 或更高版本及 Chrome for Testing，设置 `CHROME_PATH`。执行 `npm ci` 和 `npm run build`，用 `node dist/cli/index.js help` 查看开发版入口。执行 `npm test` 运行测试。

## 切换小红书账号

在客户端工具栏点击「小红书账号」扩展图标，或按 Alt+Shift+X 打开侧边栏。点击顶部「添加账号」，输入备注并选择「添加并切换」，在新窗口完成小红书登录。各账号使用独立浏览器数据目录。

客户端运行期间会有一个本地 Node.js 进程为账号侧边栏提供服务。切换账号时服务会继续运行，浏览器进程退出后服务自动结束。

当前账号在列表顶部以红底显示。点击其他账号后，选择「确认切换」才会关闭当前窗口和所有标签页，请先保存草稿。切换成功后，新执行的 CLI 命令会操作目标账号。

点击账号右侧的垃圾桶并确认，即可从本机列表删除该账号。浏览器数据会保留，同名新账号会使用新的数据目录。删除当前账号前请先切换到其他账号。内置的「default」保留原有登录态，不能删除。删除功能需要新版客户端的账号服务支持。
