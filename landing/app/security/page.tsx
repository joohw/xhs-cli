import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { SITE_NAME, SITE_URL, SOCIAL_IMAGE_URL } from '@/lib/site'

const securityTitle = '会话与本地数据'
const securityDescription = '了解 xhs-cli 如何复用浏览器会话、在本机保存数据，以及向 AI 助手提供页面内容前需要核对的信息。'
const securityUrl = SITE_URL + '/security'

export const metadata: Metadata = {
  title: securityTitle,
  description: securityDescription,
  keywords: [SITE_NAME, '小红书会话复用', '本地数据安全', '浏览器数据目录', '人工确认'],
  alternates: { canonical: securityUrl },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'zh_CN',
    url: securityUrl,
    title: `${securityTitle} | ${SITE_NAME}`,
    description: securityDescription,
    images: [SOCIAL_IMAGE_URL],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${securityTitle} | ${SITE_NAME}`,
    description: securityDescription,
    images: [SOCIAL_IMAGE_URL],
  },
}
export default function Security() {
  return <><Navbar/><main className="guide-shell blog-prose"><h1>会话与本地数据</h1><h2>浏览器会话</h2><p>xhs-cli 连接本机浏览器。已有账号沿用注册表中当前账号的浏览器目录。命令结束后断开连接，窗口和登录态保留。</p><h2>页面树</h2><p>树中可能包含笔记内容、账号名称和输入框文本。将输出交给外部 Agent 前，请确认它可以读取这些内容。</p><h2>人工确认</h2><p>登录、扫码和验证码由用户在浏览器中完成。发布、发送或删除前，先核对目标页面和内容。</p><h2>本地目录</h2><p>会话存放在 <code>~/.xhs-cli/.cache/</code> 下。浏览器数据目录可能包含仍有效的登录信息，请勿分享或提交到仓库。</p></main><Footer/></>
}
