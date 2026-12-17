import { RELEASE_URL } from '@/lib/site'

const installers = [
  { system: 'Windows', cpu: '64 位 · EXE', file: 'win-x64.exe', steps: '运行安装程序，再打开一个新终端。' },
  { system: 'macOS', cpu: 'Apple 芯片 · DMG', file: 'mac-arm64.dmg', steps: '将应用拖入「应用程序」，打开一次以安装命令。' },
  { system: 'macOS', cpu: 'Intel 芯片 · DMG', file: 'mac-x64.dmg', steps: '在「关于本机」确认处理器为 Intel 后下载。' },
]

export default function Downloads() {
  return (
    <section id="download" className="scroll-mt-16 bg-rose-50 text-slate-950 px-6 py-16">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-2">下载 xhs-cli</h2>
        <p className="text-slate-600">安装包内置 Node.js 和简体中文浏览器。旧 npm 发行渠道已弃用。</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {installers.map(({ system, cpu, file, steps }) => (
            <a key={file} href={`${RELEASE_URL}/download/XhsCLI-${file}`} className="rounded-xl border border-rose-200 bg-white p-6 hover:border-rose-600 focus-visible:outline-rose-700">
              <span className="block text-sm text-rose-700">{cpu}</span>
              <strong className="block text-2xl mt-1">下载 {system} ↓</strong>
              <span className="block text-sm mt-4 text-slate-600">{steps}</span>
            </a>
          ))}
        </div>
        <a className="inline-block mt-6 text-sm underline" href={RELEASE_URL}>查看发布说明和 SHA-256 校验值 ↗</a>
      </div>
    </section>
  )
}
