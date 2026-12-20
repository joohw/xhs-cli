import type { Metadata } from 'next'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import Demo from '@/components/Demo'
import Footer from '@/components/Footer'
import { SITE_NAME, SKILL_FILE, SKILL_MARKDOWN_URL, SKILL_URL, SOCIAL_IMAGE_URL } from '@/lib/site'
import CopySkill from './CopySkill'
import OpenXhs from './OpenXhs'

const agents = [
  { name: 'Claude Code', icon: 'claudecode' },
  { name: 'Cursor', icon: 'cursor' },
  { name: 'Gemini CLI', icon: 'gemini' },
  { name: 'GitHub Copilot', icon: 'copilot' },
  { name: 'Codex', icon: 'codex' },
  { name: 'OpenCode', icon: 'opencode' },
]

const skillTitle = '浏览器 Skill'
const skillDescription = '复制安装指令，让 Claude Code、Codex 等 AI 助手安装 xhs-cli Skill。试用搜索笔记、整理评论、写草稿等六个场景的示例指令，或下载 SKILL.md 原文。'
const installPrompt = `请帮我安装 xhs-cli Skill。下载 ${SKILL_MARKDOWN_URL} 并将原文保存到你的技能目录下的 xhs-cli/SKILL.md。`

export const metadata: Metadata = {
  title: skillTitle,
  description: skillDescription,
  keywords: [SITE_NAME, 'xhs-cli Skill', 'SKILL.md', '小红书 AI 助手', 'Claude Code', 'Codex'],
  alternates: { canonical: SKILL_URL },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'zh_CN',
    url: SKILL_URL,
    title: `${skillTitle} | ${SITE_NAME}`,
    description: skillDescription,
    images: [SOCIAL_IMAGE_URL],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${skillTitle} | ${SITE_NAME}`,
    description: skillDescription,
    images: [SOCIAL_IMAGE_URL],
  },
}

export default async function SkillPage() {
  const skill = await readFile(path.join(process.cwd(), 'public', SKILL_FILE), 'utf8')
  if (!skill.trim()) throw new Error(`${SKILL_FILE} 为空`)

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
          <p>把安装指令发给能运行本机命令的 AI 助手。</p>
          <div className="skill-actions">
            <CopySkill instruction={installPrompt} />
            <OpenXhs />
          </div>
          <details>
            <summary>查看 Skill 原文</summary>
            <pre>{skill}</pre>
            <a href={SKILL_FILE} download>下载 SKILL.md ↓</a>
          </details>
        </section>
        <Demo />
      </main>
      <Footer />
    </div>
  )
}
