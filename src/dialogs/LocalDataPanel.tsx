/**
 * dialogs/LocalDataPanel.tsx — 设置「本机配置」子页签（adj1085 / P1）
 *
 * 用户口径：桌面壳的配置应在个人目录里、可自己找到；换机器能带走。
 * 这里提供三件事：
 *  · 显示配置落点（桌面 = `%APPDATA%\iJipu`；网页 = 浏览器缓存）；
 *  · 「打开配置目录」（仅桌面）；
 *  · 「导出设置」「导入设置」zip（三端都可用，包内是 settings.json + 卡片图附件）。
 */
import { useEffect, useRef, useState } from 'react'
import { isTauriShell } from '../brand/env'
import { desktopPrefsPath, flushPrefsNow, openPrefsDir } from '../store/prefs'
import { downloadSettingsZip, exportSettingsZip, importSettingsZip } from '../store/settingsArchive'
import { t as t } from '../i18n'

export function LocalDataPanel() {
  const desktop = isTauriShell()
  const [path, setPath] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!desktop) return
    let alive = true
    void desktopPrefsPath().then((p) => {
      if (alive) setPath(p)
    })
    return () => {
      alive = false
    }
  }, [desktop])

  const say = (text: string, bad = false): void => {
    setMsg(text)
    setErr(bad)
  }

  const exportZip = async (): Promise<void> => {
    setBusy(true)
    try {
      const bytes = await exportSettingsZip()
      downloadSettingsZip(bytes)
      say(t('已导出设置备份（{kb} KB）', { kb: (bytes.byteLength / 1024).toFixed(0) }))
    } catch (e) {
      say(e instanceof Error ? e.message : String(e), true)
    } finally {
      setBusy(false)
    }
  }

  const importZip = async (file: File | null): Promise<void> => {
    if (!file) return
    if (
      !window.confirm(
        t('导入会合并同名设置（不删除本机独有的项），并在完成后重新加载界面。\n\n继续导入吗？'),
      )
    ) {
      return
    }
    setBusy(true)
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      const r = await importSettingsZip(bytes)
      await flushPrefsNow()
      // adj1333（多语言）：两句整句翻（不用"拼一段再包一层"），英文目录才能整句重排
      say(
        r.droppedImage
          ? t('已导入 {keys} 项设置、{files} 个附件（有一张卡片背景图缺失，已清空该引用），正在重新加载…', {
              keys: r.keys,
              files: r.files,
            })
          : t('已导入 {keys} 项设置、{files} 个附件，正在重新加载…', { keys: r.keys, files: r.files }),
      )
      setTimeout(() => window.location.reload(), 800)
    } catch (e) {
      say(e instanceof Error ? e.message : String(e), true)
      setBusy(false)
    }
  }

  return (
    <>
      <p className="pcfg-note">
        
        {t('本机配置是「这个人怎么用」的偏好（主题、缩放、卡片、草稿…），不随谱保存； 谱面自己的设置仍跟着 `.jps` 走。')}
      </p>
      <div className="pcfg-row">
        <span className="pcfg-row-label">{t('保存位置')}</span>
        <div className="pcfg-row-ctl">
          {desktop ? (
            <code>{path ?? t('（正在读取…）')}</code>
          ) : (
            <span>{t('浏览器本地存储（网站/PWA）；插件由宿主保存在插件目录')}</span>
          )}
        </div>
      </div>
      <div className="pcfg-row">
        <span className="pcfg-row-label">{t('配置文件')}</span>
        <div className="pcfg-row-ctl" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {desktop && (
            <button
              className="btn"
              disabled={busy}
              onClick={() => {
                void openPrefsDir().catch((e: unknown) => say(e instanceof Error ? e.message : String(e), true))
              }}
            >
              
              {t('打开配置目录')}
            </button>
          )}
          <button className="btn" disabled={busy} onClick={() => void exportZip()}>
            
            {t('导出设置…')}
          </button>
          <button className="btn" disabled={busy} onClick={() => fileRef.current?.click()}>
            
            {t('导入设置…')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".zip,application/zip"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null
              e.target.value = ''
              void importZip(f)
            }}
          />
        </div>
      </div>
      {desktop && (
        <p className="pcfg-note">
          
          {t('桌面壳把配置写在个人目录的')} <code>iJipu\settings.json</code>{t('（备份')} <code>settings.bak.json</code>{t('， 卡片图在')} <code>files\</code>{t('）；卸载时默认保留，选「完全卸载」才会一并删除。')}
        </p>
      )}
      {msg !== '' && (
        <p className="pcfg-note" style={{ color: err ? 'var(--jp-danger, #d64545)' : undefined }}>
          {msg}
        </p>
      )}
    </>
  )
}
