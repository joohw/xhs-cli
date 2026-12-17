import Link from 'next/link'

export default function Hero() {
  return <section className="cover site-inner">
    <div className="cover-copy">
      <h1>让 AI 帮你<br/>操作<em>小红书。</em></h1>
      <p>让 Agent 在你已登录的浏览器里查找笔记、阅读页面、填写内容。每一步，都从当前页面开始。</p>
      <div className="cover-actions"><a href="#download">下载安装包 <span>↓</span></a><Link href="/skill">阅读 Skill →</Link></div>
    </div>
    <figure className="page-scene" aria-label="示例：从小红书页面定位搜索框，输入城市散步">
      <div className="scene-grid" aria-hidden="true"/>
      <div className="page-sheet">
        <div className="sheet-title"><span>xiaohongshu.com</span><small>页面示例</small></div>
        <div className="sheet-body"><strong>发现</strong><div className="search-field">搜索 <span>城市散步</span></div>
        <div className="note-grid" aria-hidden="true"><i/><i/><i/></div></div>
      </div>
      <div className="scene-pointer" aria-hidden="true"><i/><span>[70218]</span></div>
      <figcaption><b>$</b> xhs fill 70218 <em>&quot;城市散步&quot;</em></figcaption>
    </figure>
  </section>
}
