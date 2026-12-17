import { RELEASE_URL } from '@/lib/site'

const platforms = [
  ['Windows', 'x64 · EXE', 'win-x64.exe'],
  ['macOS', 'Apple 芯片 · DMG', 'mac-arm64.dmg'],
  ['macOS', 'Intel · DMG', 'mac-x64.dmg'],
]

export default function Downloads() {
  return <details open id="download" className="download-menu">
    <summary>下载安装包 <span aria-hidden="true">⌄</span></summary>
    <div>{platforms.map(([os, arch, file]) => <a key={file} href={`${RELEASE_URL}/download/XhsCLI-${file}`}><strong>{os}</strong><small>{arch}</small></a>)}</div>
  </details>
}
