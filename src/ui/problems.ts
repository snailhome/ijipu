/**
 * ui/problems.ts — 编辑区「问题提示」的**转发层**（实现已下沉引擎）
 *
 * adj759（用户要求：「错误信息显示提示等共性的功能都可以独立到引擎层面」，且"应用端也应同样处理"）：
 * 分级/排序/计数/展示行/行列→偏移 全部搬到引擎 `engine/diagnostics/problems.ts`
 * —— Obsidian 插件用同一份（此前两端措辞还不同：应用 `错误[第3行 第5列] …`、插件 `第3行 第5列 …`）。
 *
 * 本文件只负责**把应用的品牌文案（`brand/copy.ts` 的 `problemCopy`）传进去**，
 * 其余导出保持原样 ⇒ 组件调用点一行都不用改。
 */
import { problemCopy } from '../brand/copy'
import { t } from '../i18n'
import { problemPositionText, translateProblemText } from '../i18n/problems'
import {
  DEFAULT_PROBLEM_LABELS,
  summarizeProblems as summarize,
  offsetOf,
  type ProblemLabels,
  type ProblemRow,
  type ProblemSummary,
} from '@ijipu/engine'

export type { ProblemRow, ProblemSummary }

/** 应用自己的分级标签（与 `problemCopy` 同源，避免两处措辞分叉） */
export const APP_PROBLEM_LABELS: ProblemLabels = {
  error: problemCopy.error,
  warning: problemCopy.warning,
  correctPrefix: problemCopy.correctPrefix,
}

/**
 * 汇总解析问题（错误在前、同类按行列出，附各级数量与最严重级别）。
 * `max` 可限制返回行数；统计数字始终是**全部**问题的。
 */
export function summarizeProblems(errors: Parameters<typeof summarize>[0], max?: number): ProblemSummary {
  const summary = summarize(errors, { max, labels: APP_PROBLEM_LABELS })
  // adj1334（多语言）：告警的 message/hint 是引擎拼的中文句子，翻在显示层（见 i18n/problems.ts）
  return {
    ...summary,
    rows: summary.rows.map((r) => {
      const label = t(r.label)
      const message = translateProblemText(r.message) ?? r.message
      // 中文原格式是 `错误[第3行 第5列] …`（标签紧贴方括号）；英文用 `Error [line 3, col 5] …`
      const pos = problemPositionText(r.line, r.col)
      return {
        ...r,
        label,
        message,
        ...(r.hint !== undefined ? { hint: translateProblemText(r.hint) ?? r.hint } : {}),
        text: /^[A-Za-z]/.test(label) ? `${label} ${pos} ${message}` : `${label}${pos} ${message}`,
      }
    }),
  }
}

export { offsetOf, DEFAULT_PROBLEM_LABELS }
