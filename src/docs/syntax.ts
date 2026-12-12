/**
 * docs/syntax.ts — `/syntax/`（脚本语法说明）入口（adj876 / adj1337）
 *
 * ⚠ `docs/SYNTAX.md` 是 `.jps` 语法的**唯一对外口径**（见根 AGENTS 五·1）：
 *   网页版与应用内帮助读的是同一份文件，改语法时改这一份即可，两边同时生效。
 *   英文页读的是 `docs/en/SYNTAX.en.md`（同一份的英译），改中文后记得同步它（见 `docs/I18N.md`）。
 */
import syntaxMd from '../../docs/SYNTAX.md?raw'
import syntaxMdEn from '../../docs/en/SYNTAX.en.md?raw'
import { renderDoc } from './render'

renderDoc({
  kind: 'syntax',
  title: { 'zh-CN': '脚本语法说明', en: 'Jianpu syntax reference' },
  md: { 'zh-CN': syntaxMd, en: syntaxMdEn },
})
