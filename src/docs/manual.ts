/**
 * docs/manual.ts — `/manual/`（操作手册）入口（adj876）
 *
 * 只 import 手册那一份 md：`/syntax/` 的语法说明由 `syntax.ts` 各自 import，
 * 两个页面**不会**互相带上对方的正文（否则文档页要白下 79KB）。
 *
 * adj1337：中文/英文正文各一份（`docs/USER-GUIDE.md` / `docs/en/USER-GUIDE.en.md`），
 * 由 `renderDoc` 按当前语言挑；这里把两份都交给它，切换语言时不用重新下载。
 */
import manualMd from '../../docs/USER-GUIDE.md?raw'
import manualMdEn from '../../docs/en/USER-GUIDE.en.md?raw'
import { renderDoc } from './render'

renderDoc({
  kind: 'manual',
  title: { 'zh-CN': '操作手册', en: 'User guide' },
  md: { 'zh-CN': manualMd, en: manualMdEn },
})
