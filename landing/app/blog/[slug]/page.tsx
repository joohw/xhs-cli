import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import StructuredData from '@/components/StructuredData'
import { buildBlogPostingJsonLd, getBlogPost } from '@/lib/blog'
import { BLOG_POSTS, blogPathname } from '@/lib/blog-data'
import { renderMarkdown } from '@/lib/markdown'
import { AUTHOR_NAME, AUTHOR_URL, SITE_URL, SOCIAL_IMAGE_URL } from '@/lib/site'

type PageProps = {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return BLOG_POSTS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) return {}

  const url = SITE_URL + blogPathname(post.slug)

  return {
    title: post.title,
    keywords: post.keywords,
    description: post.description || undefined,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      section: post.topic,
      tags: post.keywords,
      url,
      title: post.title,
      description: post.description || undefined,
      locale: 'zh_CN',
      publishedTime: post.date || undefined,
      modifiedTime: post.updated || post.date || undefined,
      authors: [AUTHOR_URL],
      images: [
        {
          url: SOCIAL_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: `${post.title} — xhs-cli`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description || undefined,
      images: [SOCIAL_IMAGE_URL],
    },
    authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  const html = await renderMarkdown(post.body)
  const jsonLd = buildBlogPostingJsonLd(post)

  return (
    <div className="site-frame">
      <StructuredData data={jsonLd} />
      <Navbar />
      <main className="site-inner article-shell">
        <article>
          <header>
            <Link href="/blog">← 博客</Link>
            <h1>{post.title}</h1>
            <div className="byline">
              <a href={AUTHOR_URL} target="_blank" rel="noopener noreferrer">{AUTHOR_NAME}</a>
              <time dateTime={post.date}>{post.date}</time>
              {post.updated !== post.date && <time dateTime={post.updated}>更新于 {post.updated}</time>}
            </div>
          </header>
          <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />
          <Link className="article-return" href="/blog">← 查看全部文章</Link>
        </article>
      </main>
      <Footer />
    </div>
  )
}
