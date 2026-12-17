export default function Hero() {
  return (
    <section className="pt-36 pb-20 px-6 bg-linear-to-br from-slate-950 via-slate-900 to-rose-950">
      <div className="max-w-6xl mx-auto grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="text-5xl sm:text-6xl font-bold text-white leading-tight tracking-tight mb-6">
            在终端管理
            <br />
            <span className="text-rose-500">小红书创作</span>
          </h1>

          <p className="text-slate-400 text-lg leading-relaxed mb-10 max-w-xl">
            xhs-cli 是面向小红书创作者与运营团队的开源 CLI。管理多账号会话、查询运营与笔记数据，并将图文素材填入创作后台。
          </p>

          <div className="flex flex-wrap gap-3 mb-12">
            <a
              href="#download"
              className="px-6 py-2.5 bg-rose-700 hover:bg-rose-600 text-white font-semibold rounded-md text-sm transition-colors"
            >
              选择安装包 ↓
            </a>
            <a
              href="https://github.com/joohw/xhs-cli#readme"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-md text-sm font-medium transition-colors"
            >
              查看文档
            </a>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-lg">
          <p className="text-slate-300 text-xs uppercase tracking-widest mb-4">快速开始</p>
          <div className="space-y-2 font-mono text-sm">
            <div>
              <span className="text-slate-400 select-none">$ </span>
              <span className="text-rose-400">xhs account add studio</span>
            </div>
            <div>
              <span className="text-slate-400 select-none">$ </span>
              <span className="text-rose-400">xhs account use studio</span>
            </div>
          </div>
          <p className="text-slate-300 text-xs mt-4">接下来运行 xhs login，在本机浏览器完成登录。</p>
        </div>
      </div>
    </section>
  )
}
