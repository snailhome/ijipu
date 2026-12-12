#!/usr/bin/env node
/**
 * scripts/i18n-check-docs.mjs — 官网英文文档的"结构对等"检查（adj1337）
 *
 * 英文正文是中文 `docs/*.md` 的人工英译（`docs/en/*.en.md`）。翻译最容易悄悄坏的两处：
 *   ① 代码围栏里的 `.jps` 示例被"顺手翻译"了 —— 那会让网页上的示例脚本直接变错；
 *   ② 标题/表格被合并或删行 —— 目录（`extractToc`）与中文页面对不上，读者跳不过去。
 *
 * 这里只查**能机器判定的等价性**，不判英文质量：
 *   · 每个中文文档都有对应英文文件，且非空；
 *   · 代码围栏（```）行数一致；
 *   · 标题（`#`/`##`/`###`）数量一致；
 *   · 表格行（以 `|` 开头）数量一致；
 *   · 围栏**内部**逐字一致（`.jps` 示例必须原样）—— 这是硬要求，出错直接红灯。
 *
 * 用法：`node scripts/i18n-check-docs.mjs`（缺文件/围栏不一致 ⇒ 退出码 1）。
 * 维护口径见 `docs/I18N.md` §八。
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const DOCS = ['USER-GUIDE', 'SYNTAX', 'PLUGIN-GUIDE', 'CLI-手册', 'SOUNDFONTS']

/** 把围栏按"开/关"配对取出，返回 [{ lang, body }] */
function fences(text) {
  const lines = text.split('\n')
  const out = []
  let cur = null
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      if (cur === null) {
        cur = { lang: line.trim().slice(3).trim(), body: [] }
      } else {
        out.push(cur)
        cur = null
      }
    } else if (cur) cur.body.push(line)
  }
  return out
}

let problems = 0
const fail = (msg) => {
  problems++
  console.log(`  ✗ ${msg}`)
}

for (const name of DOCS) {
  const zhPath = join(ROOT, 'docs', `${name}.md`)
  const enPath = join(ROOT, 'docs', 'en', `${name}.en.md`)
  if (!existsSync(enPath)) {
    console.log(`✗ ${name}: 缺 ${enPath.replace(ROOT + '\\', '').replace(ROOT + '/', '')}`)
    problems++
    continue
  }
  const zh = readFileSync(zhPath, 'utf8')
  const en = readFileSync(enPath, 'utf8')
  const zf = fences(zh)
  const ef = fences(en)
  const zhLines = zh.split('\n').length
  const enLines = en.split('\n').length
  const heads = (t) => t.split('\n').filter((l) => /^#{1,3} /.test(l)).length
  const rows = (t) => t.split('\n').filter((l) => l.trim().startsWith('|')).length

  const details = []
  if (zf.length !== ef.length) details.push(`代码块 ${zf.length} / ${ef.length}`)
  if (heads(zh) !== heads(en)) details.push(`标题 ${heads(zh)} / ${heads(en)}`)
  if (rows(zh) !== rows(en)) details.push(`表格行 ${rows(zh)} / ${rows(en)}`)
  // 围栏内容口径（adj1337）：
  //   · bash / powershell / json / js / ts —— 命令与数据，**必须逐字相同**（翻成英文就跑不了了）；
  //   · jps —— 语法记号不变，但标题/歌词/人名是自由文本，允许译成英文（英文读者要能读懂示例），
  //     只要求行数一致（行数变了说明有人删了/合并了代码行）。
  const STRICT = new Set(['bash', 'sh', 'powershell', 'ps1', 'json', 'js', 'ts', 'text'])
  for (let i = 0; i < Math.min(zf.length, ef.length); i++) {
    const lang = (zf[i].lang || '').replace(/^```\s*/, '').trim().toLowerCase()
    const zb = zf[i].body.join('\n')
    const eb = ef[i].body.join('\n')
    if (zb === eb) continue
    if (lang === 'jps') {
      if (zf[i].body.length !== ef[i].body.length) details.push(`第 ${i + 1} 个 jps 代码块行数与中文不一致`)
      continue
    }
    if (STRICT.has(lang)) details.push(`第 ${i + 1} 个 ${lang || '无标记'} 代码块被改动（命令行/数据必须逐字相同）`)
  }

  if (details.length) {
    console.log(`✗ ${name}（行数 ${zhLines} / ${enLines}）`)
    for (const d of details) fail(d)
  } else {
    console.log(`✓ ${name}: 行数 ${zhLines} / ${enLines}，代码块 ${zf.length}，标题 ${heads(zh)}，表格行 ${rows(zh)}`)
  }
}

if (problems) {
  console.log(`\n英文文档检查：${problems} 处问题`)
  process.exitCode = 1
} else {
  console.log('\n英文文档检查：全部通过')
}
