#!/usr/bin/env node
/**
 * scripts/i18n-build-catalog.mjs — 把 `src/i18n/en/raw/batch-*.json` 合并成 `src/i18n/en/app.ts`（adj1333）
 *
 * 为什么不让翻译批次直接写 .ts：JSON 里键/值原样存，合并时统一转义（单引号、反斜杠、换行），
 * 避免每个批次各自处理引号写坏文件。合并后 raw/ 保留作翻译源，`app.ts` 才是被引用的产物。
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const RAW = join(ROOT, 'src', 'i18n', 'en', 'raw')
const OUT = join(ROOT, 'src', 'i18n', 'en', 'app.ts')

const map = new Map()
for (const name of readdirSync(RAW).filter((n) => /^batch-\d+\.json$/.test(n)).sort()) {
  const obj = JSON.parse(readFileSync(join(RAW, name), 'utf8'))
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v !== 'string' || v.trim() === '') {
      console.error(`空/非法译文（${name}）：${k}`)
      process.exitCode = 1
      continue
    }
    if (map.has(k) && map.get(k) !== v) console.error(`重复键（${name}）：${k}`)
    map.set(k, v)
  }
}

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '\\r').replace(/\n/g, '\\n')}'`
const rows = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh'))
const body = rows.map(([k, v]) => `  ${q(k)}: ${q(v)},`).join('\n')
writeFileSync(
  OUT,
  `/**\n * i18n/en/app.ts — 应用界面英文目录（adj1333，由 scripts/i18n-build-catalog.mjs 从 raw/batch-*.json 生成，勿手改）\n *\n * 键是中文原文；缺条目时运行时回落中文。\n */\nimport type { Catalog } from '../index'\n\nconst app: Catalog = {\n${body}\n}\n\nexport default app\n`,
  'utf8',
)
console.log(`已生成 ${rows.length} 条 → src/i18n/en/app.ts`)
