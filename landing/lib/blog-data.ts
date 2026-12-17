export type BlogPostDef = {
  slug: string
  topic: string
  priority: number
}

export const BLOG_POSTS: BlogPostDef[] = [
  { slug: 'xiaohongshu-mcp', topic: '工具选型', priority: 0.9 },
  { slug: 'xiaohongshu-cli', topic: '安装排查', priority: 0.9 },
  { slug: 'xiaohongshu-claude-code-skill', topic: 'AI 助手', priority: 0.88 },
  { slug: 'xhs-cli-macos-windows-install', topic: '安装排查', priority: 0.86 },
  { slug: 'xiaohongshu-ai-search', topic: 'AI 搜索', priority: 0.85 },
  { slug: 'xiaohongshu-keyword-research', topic: '选题策划', priority: 0.85 },
  { slug: 'xiaohongshu-competitor-analysis', topic: '竞品分析', priority: 0.85 },
  { slug: 'xiaohongshu-comment-insights', topic: '评论分析', priority: 0.85 },
  { slug: 'xiaohongshu-title-writing-with-ai', topic: '内容创作', priority: 0.85 },
  { slug: 'xiaohongshu-engagement-rate', topic: '笔记复盘', priority: 0.85 },
  { slug: 'xiaohongshu-weekly-review-template', topic: '笔记复盘', priority: 0.85 },
  { slug: 'xhs-cli-automation-intro', topic: '快速上手', priority: 0.85 },
  { slug: 'xhs-content-publishing-workflow', topic: '内容创作', priority: 0.82 },
  { slug: 'xiaohongshu-multi-account-cli', topic: '账号管理', priority: 0.8 },
  { slug: 'xiaohongshu-creator-data-cli', topic: '后台数据', priority: 0.78 },
  { slug: 'xhs-cli-agent-integration', topic: 'AI 助手', priority: 0.78 },
  { slug: 'xhs-cli-troubleshooting', topic: '故障排查', priority: 0.76 },
]

export type BlogPostMeta = BlogPostDef & {
  title: string
  keywords: string[]
  description: string
  date: string
  updated: string
  lastModified: Date
}

export type BlogPost = BlogPostMeta & {
  body: string
}

export function blogBySlug(slug: string): BlogPostDef | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug)
}

export function blogPathname(slug: string): string {
  return `/blog/${slug}`
}
