import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import { getAllBlogPosts } from '@/lib/blog'
import { SITE_URL, SOCIAL_IMAGE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: '页面操作指南',
  description: 'xhs-cli 教程：页面引用、会话复用与交互示例。',
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/blog`,
    title: '页面操作指南 | xhs-cli',
    description: 'xhs-cli 教程：页面引用、会话复用与交互示例。',
    locale: 'zh_CN',
    images: [
      {
        url: SOCIAL_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'xhs-cli 小红书运营命令行工具',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '页面操作指南 | xhs-cli',
    description: 'xhs-cli 教程：页面引用、会话复用与交互示例。',
    images: [SOCIAL_IMAGE_URL],
  },
}

export default function BlogIndexPage() {
  const posts = getAllBlogPosts()

  return (
    <div className="bg-[var(--bg)] min-h-screen">
      <Navbar />
      <main className="px-6 pt-28 pb-16">
        <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[var(--ink)] mb-3">页面操作指南</h1>
        <p className="text-[var(--muted)] mb-10">从当前页面树出发，按可见节点完成操作。</p>

        {posts.length === 0 ? (
          <p className="text-[var(--muted)]">暂无文章。</p>
        ) : (
          <ul className="space-y-4">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="block rounded-lg border border-[var(--line)] p-5 transition-colors hover:border-[var(--red)]"
                >
                  {post.date ? <time dateTime={post.date} className="text-xs text-[var(--muted)]">{post.date}</time> : null}
                  <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">{post.title}</h2>
                  {post.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{post.description}</p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
