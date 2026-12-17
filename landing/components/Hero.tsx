import Link from 'next/link'

export default function Hero() {
  return <section className="cover site-inner">
    <div><h1>在终端里，<br/><em>读懂当前页面。</em></h1>
      <p>把小红书页面读成一棵可访问性树。你和 Agent 都能用树里的节点引用，点击链接、填写文字、继续浏览。</p>
      <div className="cover-actions"><a href="#download">下载安装包 ↓</a><Link href="/skill">阅读 Skill →</Link></div>
    </div>
    <figure className="console"><figcaption><span>● ● ●</span> 页面树示例</figcaption>
      <pre><b>$ xhs snapshot</b>{'\n\n'}URL &quot;https://www.xiaohongshu.com/&quot;{'\n'}RootWebArea &quot;小红书&quot;{'\n'}  navigation{'\n'}    link <i>[18426]</i> &quot;发现&quot;{'\n'}  textbox <i>[70218]</i> &quot;搜索&quot;{'\n\n'}<b>$ xhs fill 70218 &quot;城市散步&quot;</b></pre>
    </figure>
  </section>
}
