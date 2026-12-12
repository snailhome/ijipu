#!/usr/bin/env node
/**
 * scripts/i18n-codemod.mjs — 把界面中文文案机械地包上 t()（adj1333）
 *
 * 为什么用 codemod 而不是人工逐文件改：应用 + 插件约两千处文案，人工改一遍要几十小时，
 * 而且容易漏。这里用 TypeScript 的 AST 只做**文本插入**（不重排格式、不动逻辑）：
 *
 *  ① JSX 文本：`<span>导出</span>` → `<span>{t('导出')}</span>`（前后空白保留，内部空白归一）
 *  ② JSX 属性：`title="导出"` → `title={t('导出')}`（只认可见属性；`data-*` / `id` / `key` 等跳过）
 *  ③ 通知类调用：`new Notice('已保存')` / `toast('…')` / `alert('…')` → 参数包 t()
 *  ④ 对象里的界面字段：`{ label: '全局', title: '…', desc: '…' }` → 值包 t()
 *
 * 明确**不处理**（留给人工/后续批次）：
 *  - 带变量的模板串（需要按占位符合并整句，机械替换会把语序写死）；
 *  - 用于比较/枚举的固定值（`=== '全局'`、switch case、对象键）；
 *  - `console.*`、import/export、类型字面量、CSS 字符串。
 *
 * 若文件里已有名为 `t` 的局部绑定（map 回调参数等），自动改用别名 `tt` 以免遮蔽。
 *
 * 用法：
 *   node scripts/i18n-codemod.mjs            # 只报告将改多少处
 *   node scripts/i18n-codemod.mjs --apply    # 真正写入
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import ts from 'typescript'

const ROOT = resolve(import.meta.dirname, '..')
const argValue = (name) => {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}
// 默认是应用仓库；插件用 `--src ../obsidian-ijipu/src --i18n ../obsidian-ijipu/src/i18n`
const SRC = resolve(argValue('src') ?? join(ROOT, 'src'))
const I18N_BASE = resolve(argValue('i18n') ?? join(SRC, 'i18n'))
const APPLY = process.argv.includes('--apply')
const HAN = /[\u3400-\u9fff\uf900-\ufaff]/

const ATTR_ALLOW = new Set([
  'title',
  'placeholder',
  'aria-label',
  'aria-description',
  'alt',
  'label',
  'text',
  'description',
  'tooltip',
  'caption',
  'hint',
])
const PROP_ALLOW = new Set([
  'label',
  'title',
  'text',
  'desc',
  'description',
  'placeholder',
  'hint',
  'tooltip',
  'message',
  'caption',
  'note',
  'tip',
  'emptyText',
  'okText',
  'cancelText',
  'confirmText',
  'tagline',
])
const CALL_ALLOW = /(?:^|\.)(?:Notice|notice|alert|confirm|toast|Toast|notify|report|pushToast|showToast|setToast|setNotice|setError|setStatus|setMessage|setTitle|setHint|setName|setDesc|setDescription|setPlaceholder|setButtonText|setTooltip|setHeading|setLabel|warn)$/

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'gen' || name === 'node_modules') continue
    const p = join(dir, name)
    if (p === I18N_BASE || p.startsWith(I18N_BASE + (process.platform === 'win32' ? '\\' : '/'))) continue
    if (statSync(p).isDirectory()) walk(p, out)
    else if (
      /\.(ts|tsx)$/.test(name) &&
      !/^i18n/.test(name) &&
      !/copyRaw\.ts$/.test(name)
    )
      out.push(p)
  }
  return out
}

/** 单引号字面量（保持项目风格） */
function quote(s) {
  return `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n')}'`
}

/** 某个位置是否在 t()/tt() 调用里 */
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

/** 该字符串是否被用作比较/分支值（这些不能翻译） */
function usedAsValue(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isBinaryExpression(p)) {
      const op = p.operatorToken.kind
      if (
        op === ts.SyntaxKind.EqualsEqualsEqualsToken ||
        op === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
        op === ts.SyntaxKind.EqualsEqualsToken ||
        op === ts.SyntaxKind.ExclamationEqualsToken
      )
        return true
    }
    if (ts.isCaseClause(p) || ts.isSwitchStatement(p)) return true
    if (ts.isArrayLiteralExpression(p)) return true // 常见：页签 id 列表，翻译会改行为
    if (ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression)) {
      const m = p.expression.name.text
      if (m === 'includes' || m === 'indexOf' || m === 'startsWith' || m === 'endsWith' || m === 'has')
        return true
    }
  }
  return false
}

function scanFile(file) {
  const text = readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  // 文件里已有 `t` 绑定吗（含箭头参数 / map 回调）
  const hasT = /(?:const|let|var|function)\s+t\b|\(\s*t\s*[,):]|\bt\s*=>/.test(text)
  const fn = hasT ? 'tt' : 't'
  const edits = []
  const add = (node, replacement) => {
    edits.push({ start: node.getStart(sf), end: node.getEnd(), text: replacement })
  }

  const visit = (node) => {
    // 模块顶层不包 t()：那时语言目录还没装载，会把中文冻死
    if (!inFunction(node)) {
      ts.forEachChild(node, visit)
      return
    }
    // ① JSX 文本
    if (ts.isJsxText(node) && HAN.test(node.text) && !insideT(node)) {
      const raw = node.text
      const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/)
      const inner = (m?.[2] ?? raw).replace(/\s+/g, ' ').trim()
      if (inner !== '' && HAN.test(inner)) {
        add(node, `${m?.[1] ?? ''}{${fn}(${quote(inner)})}${m?.[3] ?? ''}`)
      }
    }
    // ② JSX 属性
    if (
      ts.isJsxAttribute(node) &&
      node.initializer &&
      ts.isStringLiteral(node.initializer) &&
      HAN.test(node.initializer.text) &&
      ATTR_ALLOW.has(node.name.getText(sf)) &&
      !insideT(node)
    ) {
      add(node.initializer, `{${fn}(${quote(node.initializer.text)})}`)
    }
    // ③ 通知类调用 / ④ 对象界面字段
    if (ts.isCallExpression(node) && node.arguments.length >= 1) {
      const callee = node.expression.getText(sf)
      // 插件设置的下拉：第一个参数是**值/id**，只翻第二个参数（显示文字）
      if (/\.addOption$/.test(callee) && node.arguments.length >= 2 && !insideT(node)) {
        const label = node.arguments[1]
        if (
          (ts.isStringLiteral(label) || ts.isNoSubstitutionTemplateLiteral(label)) &&
          HAN.test(label.text)
        ) {
          add(label, `${fn}(${quote(label.text)})`)
        }
      }
      if (CALL_ALLOW.test(callee) && !insideT(node)) {
        for (const arg of node.arguments) {
          if (
            (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg)) &&
            HAN.test(arg.text)
          ) {
            add(arg, `${fn}(${quote(arg.text)})`)
          }
        }
      }
    }
    if (ts.isPropertyAssignment(node) && HAN.test(node.initializer.getText(sf))) {
      const key = node.name.getText(sf).replace(/^['"]|['"]$/g, '')
      if (PROP_ALLOW.has(key)) {
        const v = node.initializer
        if (
          (ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v)) &&
          HAN.test(v.text) &&
          !insideT(node) &&
          !usedAsValue(v)
        ) {
          add(v, `${fn}(${quote(v.text)})`)
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)

  if (edits.length === 0) return { file, count: 0, fn, text, sf }
  // 去重（同一节点可能被多条规则命中）
  const uniq = [...new Map(edits.map((e) => [`${e.start}-${e.end}`, e])).values()].sort(
    (a, b) => b.start - a.start,
  )
  let out = text
  for (const e of uniq) out = out.slice(0, e.start) + e.text + out.slice(e.end)

  // 插入 import（若文件还没从 i18n 引 t/tt）
  if (!new RegExp(`from ['"][^'"]*i18n(?:/index)?['"]`).test(out)) {
    const imp = `import { t as ${fn} } from '${relativeI18n(file)}'\n`
    const pos = insertionPoint(out)
    out = out.slice(0, pos) + imp + out.slice(pos)
  }
  return { file, count: uniq.length, fn, text: out, sf }
}

function relativeI18n(file) {
  let rel = relative(dirname(file), I18N_BASE).replace(/\\/g, '/')
  if (!rel.startsWith('.')) rel = `./${rel}`
  return rel.replace(/\.ts$/, '')
}

/** 是否在函数/组件体里（模块顶层的字面量不能包 t()：import 时语言目录还没装载） */
function inFunction(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isFunctionLike(p) || ts.isClassStaticBlockDeclaration(p)) return true
  }
  return false
}

/** import 插入点：最后一个顶层的 import 语句之后；没有就放在文件头注释之后 */
function insertionPoint(text) {
  const sf = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  let pos = 0
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) pos = st.getEnd()
    else break
  }
  if (pos > 0) return pos + 1
  return 0
}

let total = 0
const touched = []
for (const file of walk(SRC)) {
  const r = scanFile(file)
  if (r.count === 0) continue
  total += r.count
  touched.push(r)
  if (APPLY) writeFileSync(file, r.text, 'utf8')
}
console.log(`${APPLY ? '已写入' : '将修改'} ${touched.length} 个文件、${total} 处`)
for (const r of touched.sort((a, b) => b.count - a.count)) {
  console.log(`  ${r.count}\t${relative(ROOT, r.file)}${r.fn === 'tt' ? '（别名 tt）' : ''}`)
}
