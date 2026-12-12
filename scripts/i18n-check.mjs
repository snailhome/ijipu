#!/usr/bin/env node
/**
 * scripts/i18n-check.mjs — 多语言迁移检查（adj1333）
 *
 * 做三件事：
 *  ① 抽出源码里所有 `t('中文原文')` 的键；
 *  ② 从英文目录里取出已有键，**列出缺失**（缺条目界面会回落中文）；
 *  ③ 粗略列出「还含中文、但没包在 t() 里」的字符串/JSX 文本 —— 这是**迁移进度**，
 *     不是硬错误（有些中文是数据/比较值，按 `docs/I18N.md` 的规则本来就不该包）。
 *
 * 用法：
 *   node scripts/i18n-check.mjs            # 报告
 *   node scripts/i18n-check.mjs --check    # 有缺翻译时退出码 1（可接进 CI/发布前检查）
 *   node scripts/i18n-check.mjs --unwrapped # 额外列出未包裹清单（默认只给计数）
 *
 * 为什么不用正则：TSX 里 JSX 文本、属性、模板串、注释混在一起，正则会把注释也算进去。
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import ts from 'typescript'

const ROOT = resolve(import.meta.dirname, '..')
const SRC = join(ROOT, 'src')
const ENTRY = join(SRC, 'i18n', 'en', 'index.ts')
const HAN = /[\u3400-\u9fff\uf900-\ufaff]/

const args = new Set(process.argv.slice(2))
const CHECK = args.has('--check')
const SHOW_UNWRAPPED = args.has('--unwrapped')

/** 递归收集源码文件 */
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'gen' || name === 'node_modules' || name === 'i18n') continue
    const p = join(dir, name)
    const st = statSync(p)
    if (st.isDirectory()) walk(p, out)
    else if (/\.(ts|tsx)$/.test(name)) out.push(p)
  }
  return out
}

/** 载入英文目录的键：直接解析 `src/i18n/en/*.ts` 的对象字面量（不执行、不依赖打包器） */
function loadCatalogKeys() {
  const keys = new Set()
  const dir = join(SRC, 'i18n', 'en')
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.ts') || name === 'index.ts') continue
    const file = join(dir, name)
    const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
    const visit = (node) => {
      if (ts.isPropertyAssignment(node) && ts.isObjectLiteralExpression(node.parent)) {
        const n = node.name
        if (ts.isIdentifier(n) || ts.isStringLiteral(n)) keys.add(n.text)
      }
      ts.forEachChild(node, visit)
    }
    visit(sf)
  }
  return keys
}

/** 这些文件里的中文是**数据/资源名**，显示时由 `localized`/`localizeDisplay` 惰性翻译，
 *  源码里本来就该是中文原文（不包 t()），不算"未包裹"。 */
const RAW_DATA_FILES = [
  'src/ui/toolIcons.ts', // 图标文件名（public/icons/菜单.png）
  'src/editor/padLayout.ts', // 显示字段在 `.map(localizeDisplay)` 里惰性翻译
  'src/editor/completions.ts', // 显示字段在导出时 `.map(localizeLabel)` 惰性翻译
  'src/brand/themes.ts', // 主题名/说明在 `PageConfigDialog` 里 tt() 显示
]

/** 数据源里「给人看的字段」：这些中文串同样必须有英文，否则显示层会静默回落中文 */
const DISPLAY_FIELDS = new Set(['label', 'hint', 'name', 'desc', 'title'])

/** 在 `src/` 之外、但显示时同样要查目录的数据文件（引擎不能引 i18n，翻译在显示层做） */
const EXTRA_DATA_FILES = ['packages/ijipu-engine/src/engine/playback/gmVoices.ts']

/** 判断一个节点是否在 `t(...)` 调用里 */
function insideT(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (
      ts.isCallExpression(p) &&
      ts.isIdentifier(p.expression) &&
      (p.expression.text === 't' || p.expression.text === 'tt')
    )
      return true
  }
  return false
}

/** 扫描一个文件（`copyRaw.ts` 是纯文案数据：里面的中文串就是将来的键，不算"未包裹"） */
function scanFile(file) {
  const rawData = RAW_DATA_FILES.includes(relative(ROOT, file).replace(/\\/g, '/'))
  const rawCopy = /copyRaw\.ts$/.test(file)
  const text = readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const keys = []
  const unwrapped = []
  const lineOf = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1

  const visit = (node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      (node.expression.text === 't' || node.expression.text === 'tt') &&
      node.arguments.length > 0
    ) {
      const a = node.arguments[0]
      if (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) keys.push(a.text)
    }
    if (!rawData && ts.isJsxText(node) && HAN.test(node.text) && node.text.trim() !== '' && !insideT(node)) {
      unwrapped.push({ line: lineOf(node.getStart(sf)), text: node.text.trim().slice(0, 80) })
    }
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      HAN.test(node.text) &&
      !insideT(node)
    ) {
      if (rawCopy) {
        keys.push(node.text)
      } else {
        const p = node.parent
        const skip =
          p &&
          (ts.isImportDeclaration(p) ||
            ts.isExportDeclaration(p) ||
            ts.isImportTypeNode(p) ||
            ts.isLiteralTypeNode(p) ||
            (ts.isCallExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === 'console'))
        // 数据源（padLayout/completions/themes）：给人看的字段必须在目录里有译文
        const displayField =
          rawData &&
          p &&
          ts.isPropertyAssignment(p) &&
          DISPLAY_FIELDS.has(p.name.getText())
        if (displayField) {
          keys.push(node.text)
        } else if (!skip && !rawData) unwrapped.push({ line: lineOf(node.getStart(sf)), text: `"${node.text.slice(0, 80)}"` })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return { keys, unwrapped }
}

const catalog = loadCatalogKeys()
const allKeys = new Set()
const unwrappedByFile = new Map()
for (const file of walk(SRC)) {
  const { keys, unwrapped } = scanFile(file)
  for (const k of keys) allKeys.add(k)
  if (unwrapped.length > 0) unwrappedByFile.set(relative(ROOT, file), unwrapped)
}

const translated = [...allKeys].filter((k) => catalog.has(k))
const missing = [...allKeys].filter((k) => !catalog.has(k)).sort()

console.log(`源码里的 t() 键：${allKeys.size} 个；英文目录已有：${catalog.size} 个；已覆盖：${translated.length} 个`)
console.log(`缺英文：${missing.length} 个`)
if (missing.length > 0) {
  for (const k of missing.slice(0, SHOW_UNWRAPPED ? 500 : 30)) console.log(`  缺  ${k}`)
  if (!SHOW_UNWRAPPED && missing.length > 30) console.log(`  …（其余 ${missing.length - 30} 条用 --unwrapped 看）`)
}

const extraMissing = []
for (const rel of EXTRA_DATA_FILES) {
  const file = join(ROOT, rel)
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const visit = (node) => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      HAN.test(node.text) &&
      ts.isPropertyAssignment(node.parent) &&
      DISPLAY_FIELDS.has(node.parent.name.getText()) &&
      !catalog.has(node.text)
    ) {
      extraMissing.push(`${rel}: ${node.text}`)
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
}
if (extraMissing.length > 0) {
  console.log(`\n数据源（引擎/主题）里缺英文：${extraMissing.length} 条`)
  for (const row of extraMissing.slice(0, 40)) console.log(`  缺  ${row}`)
}

const totalUnwrapped = [...unwrappedByFile.values()].reduce((n, a) => n + a.length, 0)
console.log(`未包裹的中文字符串/JSX 文本：${totalUnwrapped} 处（${unwrappedByFile.size} 个文件）`)
if (SHOW_UNWRAPPED) {
  const rows = [...unwrappedByFile.entries()].sort((a, b) => b[1].length - a[1].length)
  for (const [file, items] of rows) {
    console.log(`\n${file}（${items.length}）`)
    for (const it of items.slice(0, 40)) console.log(`  ${it.line}: ${it.text}`)
  }
} else {
  const rows = [...unwrappedByFile.entries()].sort((a, b) => b[1].length - a[1].length)
  for (const [file, items] of rows.slice(0, 15)) console.log(`  ${items.length}\t${file}`)
}

if (CHECK && (missing.length > 0 || extraMissing.length > 0)) process.exit(1)
