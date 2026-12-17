import type { Metadata } from 'next'
import Link from 'next/link'
import PostList from '@/components/PostList'
import { getAllBlogPosts } from '@/lib/blog'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import Demo from '@/components/Demo'
import FAQ from '@/components/FAQ'
import Footer from '@/components/Footer'
import StructuredData from '@/components/StructuredData'
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  GITHUB_URL,
  RELEASE_URL,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  SOCIAL_IMAGE_URL,
} from '@/lib/site'

export const metadata: Metadata = {
  keywords: SITE_KEYWORDS,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'zh_CN',
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
}

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      keywords: SITE_KEYWORDS,
      inLanguage: 'zh-CN',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#software`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      image: SOCIAL_IMAGE_URL,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'macOS, Windows',
      isAccessibleForFree: true,
      downloadUrl: RELEASE_URL,
      codeRepository: GITHUB_URL,
      license: `${GITHUB_URL}/blob/main/LICENSE`,
      author: {
        '@type': 'Person',
        name: AUTHOR_NAME,
        url: AUTHOR_URL,
      },
      offers: {
        '@type': 'Offer',
        price: 0,
        priceCurrency: 'CNY',
      },
    },
  ],
}

export default function Home() {
  const latest = getAllBlogPosts().slice(0, 3)
  return (
    <div className="site-frame home">
      <StructuredData data={homeJsonLd} />
      <Navbar />
      <main>
        <Hero />
        <Demo />
        <FAQ />
        <section className="site-inner latest" aria-labelledby="latest-title">
          <div className="latest-heading">
            <h2 id="latest-title">最新文章</h2>
            <Link href="/blog">查看全部 →</Link>
          </div>
          <PostList posts={latest} />
        </section>
      </main>
      <Footer />
    </div>
  )
}
