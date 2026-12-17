import fs from 'node:fs/promises'
import path from 'node:path'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { renderMarkdown } from '@/lib/markdown'

export const metadata = { title: 'xhs-cli Skill', alternates: { canonical: '/skill' } }

export default async function SkillPage() {
  const source = await fs.readFile(path.join(process.cwd(), 'public/skills/xhs-cli/SKILL.md'), 'utf8')
  const html = await renderMarkdown(source.replace(/^---[\s\S]*?---\s*/, ''))
  return <><Navbar/><main className="guide-shell"><a download href="/skills/xhs-cli/SKILL.md">下载 SKILL.md ↓</a><article className="blog-prose" dangerouslySetInnerHTML={{ __html: html }}/></main><Footer/></>
}
