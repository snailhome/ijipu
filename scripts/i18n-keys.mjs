#!/usr/bin/env node
/**
 * scripts/i18n-keys.mjs — 导出「还缺英文的键」清单（adj1333）
 *
 * 供翻译批次使用：`node scripts/i18n-keys.mjs` 打印 JSON 数组；
 * `--batch N --size S` 只打印第 N 批（每批 S 个），方便多个翻译任务并行且互不重叠。
 * 键的判定与 `scripts/i18n-check.mjs` 保持一致（t()/tt() 的字符串参数 + copyRaw 里的中文原文）。
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import ts from 'typescript'

const ROOT = resolve(import.meta.dirname, '..')
const SRC = join(ROOT, 'src')
const EN = join(SRC, 'i18n', 'en')
const HAN = /[\u3400-\u9fff\uf900-\ufaff]/
const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? Number(process.argv[i + 1]) : def
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'gen' || name === 'node_modules') continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (/\.(ts|tsx)$/.test(name)) out.push(p)
  }
  return out
}

function catalogKeys() {
  const keys = new Set()
  for (const name of readdirSync(EN)) {
    if (!name.endsWith('.ts') || name === 'index.ts') continue
    const sf = ts.createSourceFile(name, readFileSync(join(EN, name), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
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

function collect() {
  const keys = new Set()
  for (const file of walk(SRC)) {
    const text = readFileSync(file, 'utf8')
    if (!HAN.test(text)) continue
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const rawCopy = /copyRaw\.ts$/.test(file)
    const visit = (node) => {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        (node.expression.text === 't' || node.expression.text === 'tt') &&
        node.arguments.length > 0
      ) {
        const a = node.arguments[0]
        if (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) keys.add(a.text)
      }
      if (
        rawCopy &&
        (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
        HAN.test(node.text)
      ) {
        keys.add(node.text)
      }
      ts.forEachChild(node, visit)
    }
    visit(sf)
  }
  return keys
}

const have = catalogKeys()
const missing = [...collect()].filter((k) => !have.has(k)).sort()
const batch = arg('batch', -1)
const size = arg('size', 140)
const slice = batch >= 0 ? missing.slice(batch * size, batch * size + size) : missing
console.log(JSON.stringify(slice, null, 0))
if (batch < 0) console.error(`共缺 ${missing.length} 个键`)
