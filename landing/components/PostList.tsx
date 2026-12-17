import Link from 'next/link'
import { blogPathname, type BlogPostMeta } from '@/lib/blog-data'

export default function PostList({ posts }: { posts: BlogPostMeta[] }) {
  return (
    <ul className="post-list">
      {posts.map(post => (
        <li key={post.slug}>
          <Link href={blogPathname(post.slug)}>
            <span className="post-topic">{post.topic}</span>
            <div>
              <h3>{post.title}</h3>
              <p>{post.description}</p>
            </div>
            <span className="post-arrow" aria-hidden="true">↗</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
