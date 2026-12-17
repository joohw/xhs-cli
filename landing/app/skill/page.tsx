import { readFile } from 'node:fs/promises'
import path from 'node:path'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { SITE_URL } from '@/lib/site'
import CopySkill from './CopySkill'

const agents = [
  { name: 'Claude Code', icon: 'claudecode' },
  { name: 'Cursor', icon: 'cursor' },
  { name: 'Gemini CLI', icon: 'gemini' },
  { name: 'GitHub Copilot', icon: 'copilot' },
  { name: 'Codex', icon: 'codex' },
  { name: 'OpenCode', icon: 'opencode' },
]
const skillUrl = '/skills/xhs-cli/SKILL.md'

export const metadata = {
  title: '浏览器 Skill',
  description: '复制 xhs-cli Skill，让 AI 助手在小红书查找笔记、阅读页面或填写内容。',
  alternates: { canonical: SITE_URL + '/skill' },
  openGraph: { title: '浏览器 Skill | xhs-cli', url: SITE_URL + '/skill' },
}

export default async function SkillPage() {
  const skill = await readFile(path.join(process.cwd(), 'public', skillUrl), 'utf8')
  if (!skill.trim()) throw new Error(`${skillUrl} 为空`)

  return (
    <div className="site-frame home">
      <Navbar />
      <main>
        <section className="site-inner skill">
          <h1>
            <span className="flex items-center gap-[0.35em]">
              让你的<span className="sr-only">AI 助手</span>
              <span className="skill-agents" aria-hidden="true">
                {agents.map(({ icon, name }) => (
                  <Image key={icon} src={`/agent-icons/${icon}.svg`} title={name}
                    alt="" width={48} height={48} className="size-[0.6em]" unoptimized />
                ))}
              </span>
            </span>
            学会 <em>xhs-cli</em>
          </h1>
          <CopySkill skill={skill} />
          <details>
            <summary>查看 Skill 原文</summary>
            <pre>{skill}</pre>
            <a href={skillUrl} download>下载 SKILL.md ↓</a>
          </details>
        </section>
      </main>
      <Footer />
    </div>
  )
}
