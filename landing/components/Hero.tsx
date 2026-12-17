import Image from 'next/image'
import Downloads from './Downloads'
import book from './xhs-book.webp'

export default function Hero() {
  return <section className="cover site-inner">
    <div className="cover-copy">
      <h1>让 AI 帮你<br/>操作<em>小红书。</em></h1>
      <p>让 Agent 在你已登录的浏览器里查找笔记、阅读页面、填写内容。</p>
      <Downloads />
    </div>
    <Image className="book-scene" src={book} alt="" preload unoptimized />
  </section>
}
