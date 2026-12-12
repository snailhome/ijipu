/**
 * i18n/index.ts — 应用界面多语言核心（adj1333）
 *
 * ## 口径（用户 2026-12-12 要求）
 *
 * 「开始 jp 和 ob 插件的多语言实现，目前只有中文，先实现英文翻译，但结构上应该要能够满足
 * 多种语言的实现，在 jp 全局设置里增加语言选择项，在插件设置也增加语言选择项，
 * 插件里的语言选择项与嵌入版 ijipu 的设置应是同一项」
 *
 * 落地为三件事：
 *  ① **键 = 中文原文**（gettext 风格）：代码里写 `t('导出 PDF')`，英文目录用同一句中文当键。
 *     好处是迁移可以一个文件一个文件推进，漏翻的句子自然回落中文、不会显示成 `ui.export.pdf`；
 *     加第三门语言（日语/韩语…）只是再加一份目录，不动任何调用点。
 *  ② **存储键 `ijipu.locale`**：与其它 L1 偏好同一个键空间。桌面壳落 `%APPDATA%\iJipu\settings.json`、
 *     网站落浏览器存储、嵌入版经宿主桥落插件 `data.json` 的 `embedKv` ⇒
 *     插件设置里的语言项与嵌入版 iJipu 的全局设置**天然是同一项**（不是两份再同步）。
 *  ③ **立即生效**：`setLocale()` 装载目录后通知订阅者；`App.tsx` 用 `useLocale()` 把根节点的
 *     `key` 设成语言值 ⇒ 整棵树重挂载，已打开的设置面板（状态在 uiStore）不会关掉。
 *
 * ## 约定（迁移时必守）
 *
 * - **不要在模块顶层调用 `t()`**：那会在模块求值时把当时的中文冻结下来（切语言不跟着变）。
 *   模块级常量要改成 getter / 函数，或把 `t()` 挪到渲染时。
 * - 带变量的句子用 `{name}` 占位：`t('已保存到 {path}', { path })`；英文目录可以整句重排。
 * - 英文复数用函数型目录项：`'共 {n} 个文件': (v) => \`${v.n} file${v.n === 1 ? '' : 's'}\``。
 * - 不翻译：存储键、协议字段、DOM id/class、console 日志、测试断言、代码标识符。
 */

/** 支持的语言。新增语言：这里加一项 + 建一份目录文件（见 `en/index.ts`） */
export type Locale = 'zh-CN' | 'en'

/** 句子里的变量表 */
export type Vars = Record<string, string | number>

/** 一条目录项：整句替换，或按变量做复数/语序处理 */
export type CatalogEntry = string | ((vars: Vars) => string)

/** 一门语言的目录：键是**中文原文**（含 `{name}` 占位） */
export type Catalog = Record<string, CatalogEntry>

/** 语言下拉的选项（顺序即下拉顺序；`label` 用该语言自己的写法） */
export const LOCALES: readonly { id: Locale; label: string }[] = [
  { id: 'zh-CN', label: '中文' },
  { id: 'en', label: 'English' },
]

/** 语言偏好的存储键（`ijipu.` 前缀，三端同一键空间） */
export const LOCALE_KEY = 'ijipu.locale'

/** 缺省语言（用户显式选过、值不认识时的兜底；首次启动见 `detectSystemLocale`） */
export const DEFAULT_LOCALE: Locale = 'zh-CN'

let current: Locale | null = null
let catalog: Catalog | null = null
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()
/** 英文目录里缺失的键（开发期排错用；生产不警告刷屏） */
const missing = new Set<string>()

/** 把存储里的字符串归一到支持的语言（空值/不认识交给调用方决定） */
export function normalizeLocale(value: string | null | undefined): Locale {
  return value === 'en' ? 'en' : DEFAULT_LOCALE
}

/**
 * 首次启动的缺省语言：按**系统语言**定（用户 2026-12-12 定）。
 *
 * - 系统是中文（`zh` / `zh-CN` / `zh-Hans` …）⇒ 中文；
 * - 系统是其它语言 ⇒ 有对应目录就用它，**没有就英文**（现在只有中文/英文两套目录，
 *   所以非中文系统一律落到英文）；
 * - 拿不到系统语言（Node、隐私模式）⇒ 按非中文处理，用英文，避免英文用户看到中文。
 *
 * `languages` 只在测试里显式传，真实调用读 `navigator.languages`（按偏好顺序逐个看）。
 */
export function detectSystemLocale(languages?: readonly string[]): Locale {
  const list =
    languages ??
    (typeof navigator === 'undefined'
      ? []
      : (navigator.languages ?? []).concat(navigator.language ? [navigator.language] : []))
  for (const raw of list) {
    const tag = String(raw ?? '').toLowerCase()
    if (tag === '') continue
    if (tag.startsWith('zh')) return 'zh-CN'
    const base = tag.split(/[-_]/)[0]
    const hit = LOCALES.find((l) => l.id === base)
    if (hit) return hit.id
  }
  return 'en'
}

/** 当前语言（首次调用时才读存储：必须在 prefs/embedStorage 接管 `localStorage` 之后） */
export function getLocale(): Locale {
  if (current === null) current = readStored()
  return current
}

/** 读用户选过的语言；**没选过**（首次启动）就按系统语言定 */
function readStored(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_KEY)
    if (saved === 'en') return 'en'
    if (saved !== null && saved.toLowerCase().startsWith('zh')) return 'zh-CN'
    return detectSystemLocale()
  } catch {
    return detectSystemLocale()
  }
}

/** 启动时调用一次：确定语言并（英文时）装载目录。**必须早于 App 渲染** */
export async function initLocale(): Promise<void> {
  current = readStored()
  await ensureCatalog(current)
  applyDocumentLang()
}

/**
 * 切换语言：装载目录 → 写存储 → 通知订阅者。
 *
 * 失败口径：目录装载失败就保持原语言（不写存储），调用方不需要处理异常。
 */
export async function setLocale(next: Locale): Promise<void> {
  const target = normalizeLocale(next)
  if (target === getLocale()) return
  await ensureCatalog(target)
  current = target
  try {
    window.localStorage.setItem(LOCALE_KEY, target)
  } catch {
    /* 隐私模式/配额：本次会话仍然生效，下回回落默认 */
  }
  applyDocumentLang()
  for (const fn of listeners) fn()
}

/** 订阅语言变化（React 之外用；返回值取消订阅） */
export function subscribeLocale(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** React 组件读当前语言的 hook 在 `./react`（这里不引 React：静态页 tools/landing 也要用本模块） */

/**
 * 翻译一句中文原文。
 *
 * - 中文（默认）：原样返回并填充变量；
 * - 英文：查目录；缺条目就回落中文（并在开发期记一条，供 `scripts/i18n-check.mjs` 汇总）。
 */
export function t(source: string, vars?: Vars): string {
  if (getLocale() === 'zh-CN') return fill(source, vars)
  const entry = catalog?.[source]
  if (entry === undefined) {
    if (import.meta.env.DEV) missing.add(source)
    return fill(source, vars)
  }
  return typeof entry === 'function' ? entry(vars ?? {}) : fill(entry, vars)
}

/** 缺翻译的键（开发期排错 / 检查脚本用） */
export function missingTranslations(): string[] {
  return [...missing].sort()
}

/** 把 `{name}` 占位换成实际值（值缺失时保留占位，便于发现漏传） */
export function fill(template: string, vars?: Vars): string {
  if (vars === undefined) return template
  return template.replace(/\{([A-Za-z0-9_]+)\}/g, (whole, key: string) => {
    const v = vars[key]
    return v === undefined ? whole : String(v)
  })
}

/** 英文目录按需装载（中文不需要目录，零开销） */
async function ensureCatalog(locale: Locale): Promise<void> {
  if (locale === 'zh-CN') return
  if (catalog !== null) return
  if (loading === null) {
    loading = import('./en').then((m) => {
      catalog = m.default
    })
  }
  try {
    await loading
  } catch (e) {
    loading = null
    console.warn('[iJipu] 英文语言包装载失败，暂时继续用中文：', e)
  }
}

/**
 * 把「文案对象」变成语言感知对象（adj1333 迁移用）。
 *
 * `brand/copy.ts` 里约一千条文案是**集中定义**的，逐条改成 `t('…')` 既慢又容易漏；
 * 这里在对象上装 getter：读 `uiCopy.export` 时才去查目录 ⇒ 调用点一行都不用改，
 * 切换语言后重新渲染即拿到新语言（`App` 根节点按语言换 key 重挂载）。
 *
 * 注意：
 *  - **函数型文案（带变量的）原样保留**，仍输中文 —— 它们要人工改成
 *    `(vars) => t('共 {n} 项', vars)` 或目录里的函数项，迁移清单里单独列；
 *  - 数组也**惰性**处理（Proxy：读下标才查目录）；否则模块加载时就 `.map` 会冻结成中文；
 *  - 不要在**模块顶层**解构/展开这些对象（会把当时的中文冻结成普通字符串）。
 */
export function localized<T>(source: T): T {
  if (Array.isArray(source)) {
    return new Proxy(source, {
      get(target, prop, receiver) {
        if (typeof prop === 'string' && /^\d+$/.test(prop)) {
          return localizeValue(Reflect.get(target, prop, receiver))
        }
        const value = Reflect.get(target, prop, receiver)
        return typeof value === 'function' ? value.bind(receiver) : value
      },
    }) as T
  }
  if (source === null || typeof source !== 'object') return source
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(source as Record<string, unknown>)) {
    const value = (source as Record<string, unknown>)[key]
    if (typeof value === 'string') {
      Object.defineProperty(out, key, { enumerable: true, get: () => t(value) })
    } else if (value !== null && typeof value === 'object') {
      out[key] = localized(value)
    } else {
      // 函数 / 数字 / 布尔：原样（函数型文案见上面的说明）
      out[key] = value
    }
  }
  return out as T
}

/** 递归翻译一个值（数组/对象/字符串），`localized` 的内部实现 */
function localizeValue(value: unknown): unknown {
  if (typeof value === 'string') return t(value)
  if (value !== null && typeof value === 'object') return localized(value)
  return value
}

function applyDocumentLang(): void {
  try {
    document.documentElement.lang = getLocale()
  } catch {
    /* 非浏览器环境（CLI/测试）：忽略 */
  }
}
