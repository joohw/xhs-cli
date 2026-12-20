'use client'

import { useEffect, useState } from 'react'

export default function CopySkill({ instruction }: { instruction: string }) {
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null)

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), notice.error ? 6000 : 3000)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function copy() {
    try {
      await navigator.clipboard.writeText(instruction)
      setNotice({ message: '已复制安装指令，请粘贴到 AI 助手的对话中。', error: false })
    } catch {
      setNotice({ message: '复制失败，请检查剪贴板权限。', error: true })
    }
  }

  return (
    <>
      <button className="skill-action" type="button" onClick={copy}>
        <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="3" />
          <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
        </svg>
        复制安装指令
      </button>
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-8 z-50 flex justify-center">
        {notice && (
          <div className="rounded-xl border bg-[var(--surface)] px-5 py-3 text-sm shadow-lg"
            style={{ borderColor: notice.error ? 'var(--red)' : 'var(--line)' }}>
            {notice.message}
          </div>
        )}
      </div>
    </>
  )
}
