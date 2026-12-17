import Downloads from './Downloads'

export default function Hero() {
  return <section className="cover site-inner">
    <div className="cover-copy">
      <h1>让 AI 帮你<br/>操作<em>小红书。</em></h1>
      <p>让 Agent 在你已登录的浏览器里查找笔记、阅读页面、填写内容。</p>
      <Downloads />
    </div>
    <figure className="book-scene" aria-label="酒红色硬壳笔记本插画">
      <div className="book-shadow" />
      <div className="book"><div className="book-pages"/><div className="book-ribbon"/>
        <div className="book-cover"><div className="book-mark" aria-hidden="true">xhs<span>cli</span></div></div>
      </div>
    </figure>
  </section>
}
