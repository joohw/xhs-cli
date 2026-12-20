import Link from 'next/link'

const questions = [
  [
    '需要自己敲命令吗？',
    <>
      不用。装好客户端后，打开 <Link href="/skill">Skill 页面</Link>，把安装指令发给能执行本机命令的 AI 助手。装好 Skill 后就能用自己的话提要求，也可以直接复制页面上的示例指令。
    </>,
  ],
  [
    '会不会自动发布笔记或误发内容？',
    '不会。Skill 明确要求在发布、发送或删除前，先向你展示当前账号、素材和最终文案，取得明确确认后再继续。你也可以直接要求助手只保存草稿或只读整理。',
  ],
  [
    '需要单独扫码登录吗？会破坏原有登录态吗？',
    <>
      xhs-cli 复用本机浏览器会话，遇到登录、扫码或验证码时会暂停并交由你在浏览器中完成，任务结束后保留窗口和原有登录态。详情可看{' '}
      <Link href="/security">会话与本地数据</Link>。
    </>,
  ],
  [
    '打开多个标签页或切换多账号时怎么处理？',
    '当目标页面不明确时，在浏览器中切换到你要操作的标签页再让助手重新读取即可。如需区分多个小红书账号，可通过客户端工具栏的「小红书账号」扩展切换独立浏览器数据目录。',
  ],
  [
    '和 xiaohongshu-mcp、xiaohongshu-cli 有什么区别？',
    <>
      三者是各自独立的开源项目：如果你需要配置 HTTP MCP 服务可看{' '}
      <Link href="/blog/xiaohongshu-mcp">xiaohongshu-mcp 接入指南</Link>；如果你装了 Python 版同名命令需要排查路径，可看{' '}
      <Link href="/blog/xiaohongshu-cli">xiaohongshu-cli 区别与排查</Link>。
    </>,
  ],
] as const

export default function FAQ() {
  return (
    <section className="site-inner home-section faq" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">常见问题</h2>
      {questions.map(([question, answer]) => (
        <details key={question} className="group">
          <summary>
            <span>{question}</span>
            <span className="faq-plus" aria-hidden="true">+</span>
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  )
}
