'use client'

import { useState } from 'react'

const commands = [
  ['snapshot', '读取页面', 'xhs snapshot', '读取当前页面的 URL、节点角色、名称和引用。每次操作后都会得到新的页面树。'],
  ['open', '打开网址', 'xhs open https://www.xiaohongshu.com/', '在当前标签页打开 HTTP 或 HTTPS 网址。站内导航优先点击已有链接，以保留页面上下文。'],
  ['click', '点击节点', 'xhs click 18426', '从最新页面树选取目标，传入方括号内的数字。示例中的引用仅用于演示。'],
  ['fill', '填写文字', 'xhs fill 70218 "城市散步"', '用指定文本替换可编辑节点的内容。实际输入框引用取自当前页面树。'],
  ['press', '发送按键', 'xhs press Enter', '向当前焦点发送按键。例如用 Enter 提交搜索，用 Tab 移动焦点，用 Escape 关闭弹层。'],
  ['scroll', '滚动页面', 'xhs scroll -480', '按像素垂直滚动。负数向上，正数向下；滚动后读取新出现的内容。'],
]

export default function Demo() {
  const [active, setActive] = useState(0)
  const item = commands[active]
  return <section id="commands" className="manual site-inner"><h2>六个页面操作</h2>
    <div className="command-grid"><div className="command-list" aria-label="选择命令示例">
      {commands.map(([name, label], i) => <button key={name} type="button" aria-pressed={i === active} onClick={() => setActive(i)}><code>{name}</code><span>{label}</span></button>)}
    </div><div key={item[0]} className="command-detail" aria-live="polite"><h3>{item[1]}</h3><code>$ {item[2]}</code><p>{item[3]}</p></div></div>
  </section>
}
