import Link from 'next/link'
import { GITHUB_URL } from '@/lib/site'

export default function Navbar() {
  return <header className="site-bar"><nav className="site-inner">
    <Link href="/" className="brand"><b aria-hidden="true">›_</b> xhs-cli</Link>
    <div><Link href="/#commands">命令</Link><Link href="/skill">Skill</Link><a href={GITHUB_URL}>GitHub ↗</a><Link className="nav-download" href="/#download">下载</Link></div>
  </nav></header>
}
