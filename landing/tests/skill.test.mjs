import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { after, before, test } from 'node:test'
import { createTestHarness } from 'wrangler'

const site = createTestHarness({ workers: [{ configPath: './wrangler.jsonc' }] })
before(() => site.listen())
after(() => site.close())

test('安装指令和使用示例位于 Skill 页，首页不再展示示例', async () => {
  const home = await site.fetch('/')
  assert.equal(home.status, 200)
  assert.doesNotMatch(await home.text(), /用一句话让 AI 帮你处理小红书/)

  for (const path of ['/skill', '/skill?ref=home']) {
    const response = await site.fetch(path)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /^text\/html/)
    const html = await response.text()
    assert.match(html, /复制安装指令/)
    assert.ok(html.includes('https://xhs-cli.com/skill?format-md'))
    assert.match(html, /用一句话让 AI 帮你处理小红书/)
  }
})

test('Markdown 接口与下载文件逐字节一致', async () => {
  const source = await readFile('public/skills/xhs-cli/SKILL.md')
  for (const path of ['/skill?format-md', '/skill?ref=home&format-md', '/skills/xhs-cli/SKILL.md']) {
    const response = await site.fetch(path, { redirect: 'manual' })
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /^text\/markdown; charset=utf-8$/i)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), source)
  }
})

test('仅客户端显示「打开小红书」，点击后在当前标签页打开', { skip: !process.env.CHROME_PATH }, async () => {
  const { default: puppeteer } = await import('puppeteer-core')
  const origin = 'https://xhs-cli.com'
  for (const inClient of [false, true]) {
    const browser = await puppeteer.launch({
      executablePath: process.env.CHROME_PATH,
      enableExtensions: inClient,
      args: inClient ? ['--xhs-cli-client', '--load-extension=' + resolve('../client/extension')] : [],
    })
    try {
      const [page] = await browser.pages()
      // 使用真实域名匹配扩展，网页内容全部由本地构建提供。
      await page.setRequestInterception(true)
      page.on('request', async request => {
        if (new URL(request.url()).origin !== origin) {
          return request.respond({ contentType: 'text/html', body: '<title>目标页</title>' })
        }
        const response = await site.fetch(request.url())
        await request.respond({
          status: response.status,
          contentType: response.headers.get('content-type'),
          body: Buffer.from(await response.arrayBuffer()),
        })
      })
      await page.goto(origin + '/skill', { waitUntil: 'networkidle0' })
      const link = await page.$('.skill-actions a')
      assert.equal(Boolean(link), inClient)
      if (inClient) {
        assert.equal(await link.evaluate(el => el.textContent), '打开小红书')
        await Promise.all([page.waitForNavigation(), link.click()])
        assert.equal(page.url(), 'https://www.xiaohongshu.com/')
        assert.equal(await page.evaluate(() => '__XHS_CLI__' in window), false)
      }
    } finally {
      await browser.close()
    }
  }
})
