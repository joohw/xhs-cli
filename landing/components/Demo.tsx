'use client'

import Link from 'next/link'
import { useState } from 'react'

const examples: Record<string, string[]> = {
  搜笔记: [
    '用 xhs-cli 搜索「上海 地铁 两小时 散步」。打开最多 5 篇不同的笔记，整理起点、终点、预计用时和原文链接。',
    '找出当前搜索结果里明确写了预算明细的 3 篇图文笔记，把价格和对应原句列成表格，未写明的留空。',
    '读取我当前打开的小红书笔记，提取作者提到的工具清单和适用条件，附原话出处。',
  ],
  选关键词: [
    '分别搜索「租房厨房」「租房厨房 免打孔」「租房厨房 免打孔 拆除」，每组最多看 5 篇，记录标题和读者反复问的问题。',
    '从当前搜索结果里整理出 5 个更具体的长尾提问，标出哪些适合用实测照片回答。',
    '对比这组关键词前排笔记都在解决什么具体决定，列出还没有被讲透的 2 个细节。',
  ],
  看竞品: [
    '用 xhs-cli 逐篇查看我选中的 3 篇笔记，按目标读者、标题承诺、正文证据和预算前提列成对比表。',
    '把作者在正文里明确写出的事实放在「观察」列，把可能成立的推断放在「待验证」列，不编造未展示的数据。',
    '找出这几篇同类笔记都在省略的前提条件，给我 1 个可以拍成对照清单的选题方向。',
  ],
  读评论: [
    '阅读当前笔记已加载的评论和回复，把同一个讨论里的追问合在一起，按「读者要做的决定」分组整理。',
    '从评论区挑出出现最多的 3 类真实提问，标明讨论编号和缺少的证据，跳过纯表情留言。',
    '把这几条评论里的追问改写成 3 个能用实拍或实测回答的下一篇选题标题。',
  ],
  写草稿: [
    '打开创作服务平台，把下面这版标题和正文填入编辑器草稿中，填完后截图或列出当前内容等我确认，不要点击发布。',
    '根据我提供的 3 组实测对比，帮我起草 3 个不空洞的小红书标题，分别侧重人群、场景和实测结果。',
    '检查当前编辑器里的标题和正文，核对账号昵称、分段和错别字，列出来让我最终确认。',
  ],
  做复盘: [
    '打开创作者数据页面，读取最近 7 天可见笔记的标题、阅读、点赞、收藏和评论数，标明统计日期范围。',
    '按「阅读量、收藏率、互动率」帮我整理这几篇笔记的表现，整体比率按总互动除以总阅读计算。',
    '找出其中高曝光但低收藏的笔记，结合它的标题和首屏承诺，给出 1 条下周可测试的改动建议。',
  ],
}

export default function Demo() {
  const labels = Object.keys(examples)
  const [active, setActive] = useState(labels[0])

  return (
    <section className="site-inner home-section examples" aria-labelledby="examples-title">
      <div className="section-head">
        <h2 id="examples-title">用一句话让 AI 帮你处理小红书</h2>
        <p>
          先将 <Link href="/skill">xhs-cli Skill</Link> 交给能执行本机命令的 AI 助手，再复制下面任意一条指令直接开始。
        </p>
      </div>
      <div className="prompts">
        <div className="choices" role="group" aria-label="选择使用场景">
          {labels.map(label => (
            <button
              key={label}
              type="button"
              aria-pressed={active === label}
              onClick={() => setActive(label)}
            >
              {label}
            </button>
          ))}
        </div>
        <PromptList key={active} prompts={examples[active]} />
      </div>
    </section>
  )
}

function PromptList({ prompts }: { prompts: string[] }) {
  const [status, setStatus] = useState({ index: -1, text: '' })

  async function copy(index: number) {
    try {
      await navigator.clipboard.writeText(prompts[index])
      setStatus({ index, text: '已复制' })
    } catch {
      setStatus({ index, text: '复制失败' })
    }
  }

  return (
    <ol>
      {prompts.map((prompt, index) => (
        <li key={prompt} className="prompt-line">
          <span aria-hidden="true">›</span>
          <p>{prompt}</p>
          <button type="button" onClick={() => copy(index)} aria-live="polite">
            {status.index === index ? status.text : '复制指令'}
          </button>
        </li>
      ))}
    </ol>
  )
}
