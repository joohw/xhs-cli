import { RELEASE_URL } from '@/lib/site'
const platforms = [
  ['Windows', 'x64 · EXE', 'win-x64.exe', '运行安装程序，然后打开新终端。'],
  ['Mac', 'Apple 芯片 · DMG', 'mac-arm64.dmg', '适用于 M 系列芯片。拖入「应用程序」后打开一次。'],
  ['Mac', 'Intel · DMG', 'mac-x64.dmg', '适用于 Intel 处理器。拖入「应用程序」后打开一次。'],
]
export default function Downloads() {
  return <section id="download" className="download-band"><div className="site-inner"><h2>安装到你的电脑</h2><p>安装包内置 Node.js 和简体中文浏览器。旧 npm 发行渠道已弃用。</p>
    <div className="platforms">{platforms.map(([os, arch, file, hint]) => <a key={file} href={`${RELEASE_URL}/download/XhsCLI-${file}`}><small>{arch}</small><strong>{os}<span>↓</span></strong><p>{hint}</p></a>)}</div>
    <a className="release-log" href={RELEASE_URL}>发行记录与 SHA-256 校验文件 ↗</a></div></section>
}
