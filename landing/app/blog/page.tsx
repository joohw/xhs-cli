import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import PostList from '@/components/PostList'
import StructuredData from '@/components/StructuredData'
import { getAllBlogPosts } from '@/lib/blog'
import { blogPathname } from '@/lib/blog-data'
import { SITE_KEYWORDS, SITE_URL, SOCIAL_IMAGE_URL } from '@/lib/site'

const title = '小红书运营与 AI 工具博客'
const description = '从 xiaohongshu-mcp 和 xiaohongshu-cli 选型入手，学习用 AI 搜索小红书笔记、筛选关键词、分析竞品和评论，复盘自己的内容。'
const url = SITE_URL + '/blog'

export const metadata: Metadata = {
  title,
  description,
  keywords: SITE_KEYWORDS,
  alternates: { canonical: url },
  openGraph: {
    type: 'website',
    url,
    title,
    description,
    locale: 'zh_CN',
    images: [SOCIAL_IMAGE_URL],
  },
  twitter: { card: 'summary_large_image', title, description, images: [SOCIAL_IMAGE_URL] },
}

export default function BlogIndexPage() {
  const posts = getAllBlogPosts()
  const blog = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': url + '#blog',
    name: title,
    description,
    keywords: SITE_KEYWORDS,
    url,
    inLanguage: 'zh-CN',
    blogPost: posts.map(post => ({
      '@type': 'BlogPosting',
      '@id': SITE_URL + blogPathname(post.slug) + '#article',
      headline: post.title,
      url: SITE_URL + blogPathname(post.slug),
      datePublished: post.date,
    })),
  }

  return (
    <div className="site-frame">
      <StructuredData data={blog} />
      <Navbar />
      <main className="site-inner blog-index">
        <h1>博客</h1>
        <h2>小红书运营与 AI 工具</h2>
        <PostList posts={posts} />
      </main>
      <Footer />
    </div>
  )
}
