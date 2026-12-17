import Link from 'next/link'
import { GITHUB_URL } from '@/lib/site'
export default function Footer() {
  return <footer className="site-foot"><div className="site-inner"><strong>xhs-cli</strong><nav><Link href="/skill">Skill</Link><Link href="/blog">使用指南</Link><Link href="/security">会话与数据</Link><a href={GITHUB_URL}>GitHub ↗</a></nav></div></footer>
}
