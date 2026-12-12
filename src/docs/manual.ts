/**
 * docs/manual.ts — `/manual/`（操作手册）入口（adj876）
 *
 * 只 import 手册那一份 md：`/syntax/` 的语法说明由 `syntax.ts` 各自 import，
 * 两个页面**不会**互相带上对方的正文（否则文档页要白下 79KB）。
 */
import manualMd from '../../docs/USER-GUIDE.md?raw'
import { renderDoc } from './render'
import { initLocale, t } from '../i18n'

// 文档页是独立入口：先初始化语言（会异步装载英文目录），再渲染，否则标题/正文目录会停在中文
void initLocale().then(() => {
  renderDoc({
    kind: 'manual',
    title: t('操作手册'),
    md: manualMd,
  })
})
