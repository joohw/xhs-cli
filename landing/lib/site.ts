export const SITE_URL = 'https://xhs-cli.com'
export const SITE_NAME = 'xhs-cli'
export const SITE_TITLE = 'xhs-cli — 小红书页面操作工具'
export const SITE_DESCRIPTION =
  '用 xhs-cli 和 AI 助手在本机浏览器搜索小红书笔记、整理评论和填写内容。查看 Windows、macOS 客户端和 Skill 使用说明，阅读 xiaohongshu-mcp 与 xiaohongshu-cli 选型指南。'
export const SITE_KEYWORDS = [
  'xhs-cli',
  'xiaohongshu-mcp',
  'xiaohongshu-cli',
  '小红书命令行工具',
  '小红书 AI 助手',
  '小红书运营工具',
  '小红书创作者工具',
  '小红书数据分析',
  '小红书多账号管理',
]

export const GITHUB_URL = 'https://github.com/joohw/xhs-cli'
export const RELEASE_URL = `${GITHUB_URL}/releases/latest`
export const AUTHOR_NAME = 'Joo'
export const AUTHOR_URL = 'https://github.com/joohw'
export const SOCIAL_IMAGE_URL = `${SITE_URL}/opengraph-image`

const skillPath = '/skill'
const markdownFlag = 'format-md'
export const SKILL_URL = SITE_URL + skillPath
export const SKILL_MARKDOWN_URL = `${SKILL_URL}?${markdownFlag}`
export const SKILL_FILE = '/skills/xhs-cli/SKILL.md'

export function resolveSkillAsset(url: URL) {
  if (url.pathname === skillPath && url.searchParams.has(markdownFlag)) {
    return new URL(SKILL_FILE, url)
  }
}
