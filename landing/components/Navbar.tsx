import Link from 'next/link'
import { GITHUB_URL } from '@/lib/site'

export default function Navbar() {
  return <header className="site-bar"><nav className="site-inner" aria-label="主导航">
    <Link href="/" className="brand">xhs-cli</Link>
    <div>
      <Link href="/skill">Skill</Link>
      <Link href="/blog">博客</Link>
      <a className="github-mark" href={GITHUB_URL} aria-label="GitHub 仓库"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.34-3.8-1.34-.51-1.31-1.25-1.66-1.25-1.66-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.51-.29-5.15-1.26-5.15-5.57 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15A10.74 10.74 0 0 1 12 6.14c.96 0 1.92.13 2.82.38 2.15-1.46 3.09-1.15 3.09-1.15.62 1.55.23 2.69.12 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.65 5.27-5.17 5.55.41.35.77 1.04.77 2.1v3.01c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"/></svg></a>
    </div>
  </nav></header>
}
