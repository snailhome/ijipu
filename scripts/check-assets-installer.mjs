/**
 * scripts/check-assets-installer.mjs — 资源安装器与主安装钩子的静态闸门
 *
 * 用户口径（2026-10-26）：大资源**每个文件单独一个安装包**；安装包名必须体现
 * 「资源类型 + 资源名称」；命名规则唯一出处是 `scripts/asset-naming.mjs`。
 *
 * 这里钉死：
 *  - 命名：iJipu-<Type>-<ResourceId>_<Version>_<Arch>-setup.exe；只允许 SoundFont / Tool；
 *  - 一个安装器只装一个资源文件（无 Components 多选页）；
 *  - 装进所有应用共用的 `%LOCALAPPDATA%\iJipuData`，不依赖主程序目录；
 *  - 每个资源写共享 manifest，卸载交给共享 ijipu-resource.exe（只删清单内文件）；
 *  - 主应用卸载钩子不再删除共享资源，也不再枚举旧 ResourceUninstallers。
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resourceInstallerName, validateResourceDescriptor } from './asset-naming.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const nsiPath = join(root, 'src-tauri', 'nsis', 'assets-installer.nsi')
const hooksPath = join(root, 'src-tauri', 'nsis', 'hooks.nsh')
const buildPath = join(root, 'scripts', 'build-assets-installer.mjs')
const configPath = join(root, 'resources', 'installers.json')
const nsi = existsSync(nsiPath) ? readFileSync(nsiPath, 'utf8') : ''
const hooks = existsSync(hooksPath) ? readFileSync(hooksPath, 'utf8') : ''
const build = existsSync(buildPath) ? readFileSync(buildPath, 'utf8') : ''
const config = existsSync(configPath) ? JSON.parse(readFileSync(configPath, 'utf8')) : { resources: [] }

const sample = { type: 'SoundFont', id: 'GeneralUserGS', name: 'GeneralUser GS', version: '1.471.0', source: 'x', license: 'LICENSE.txt', dir: 'soundfonts', file: 'x.sf2' }
const checks = [
  ['资源安装器脚本存在', nsi.length > 0],
  ['只允许 SoundFont / Tool 两种类型', nsi.includes('!if "${TYPE}" == "SoundFont"') && nsi.includes('!else if "${TYPE}" == "Tool"')],
  ['一个安装器只装一个资源文件（无 Components 多选页）', !nsi.includes('MUI_PAGE_COMPONENTS') && nsi.includes('Section "${TYPE_CN}：${RESOURCE_NAME}" SecResource')],
  ['显示名统一为「爱记谱・iJipu 类型・名称」且没有旧间距写法', nsi.includes('!define APP_NAME "爱记谱・iJipu ${TYPE_CN}・${RESOURCE_NAME}"') && !nsi.includes('爱记谱 iJipu') && nsi.includes('!define APP_KEY "iJipuAsset-${RESOURCE_ID}"')],
  ['主应用显示名统一为「爱记谱・iJipu」', hooks.includes('"DisplayName" "爱记谱・iJipu"')],
  ['每个资源共享 manifest（manifests/<Id>.manifest.json）', nsi.includes('!define MANIFEST "$LOCALAPPDATA\\iJipuData\\manifests\\${RESOURCE_ID}.manifest.json"') && nsi.includes('"schemaVersion": 1') && nsi.includes('"files": [')],
  ['装进所有应用共用的 iJipuData 子目录', nsi.includes('!define DATA_ROOT "$LOCALAPPDATA\\iJipuData"') && nsi.includes('SetOutPath "${DATA_ROOT}\\${SUBDIR}"') && nsi.includes('File "/oname=${FILENAME}" "${SOURCE}"')],
  ['不再依赖主程序 ijipu.exe / 安装目录', !nsi.includes('MAIN_EXE') && !nsi.includes('ReadRegStr') && !nsi.includes('MUI_PAGE_DIRECTORY')],
  ['共享卸载器随资源安装包落盘到 bin', nsi.includes('!define HELPER "$LOCALAPPDATA\\iJipuData\\bin\\ijipu-resource.exe"') && nsi.includes('File "/oname=ijipu-resource.exe" "${HELPER_SRC}"') && build.includes('/DHELPER_SRC=')],
  ['卸载入口指向共享卸载器，不再生成独立 uninst-*.exe', nsi.includes('"UninstallString" \'"${HELPER}" uninstall ${RESOURCE_ID}\'') && !nsi.includes('WriteUninstaller') && !nsi.includes('uninst-iJipu-')],
  ['不再维护 ResourceUninstallers，主卸载钩子也不枚举它', !nsi.includes('ResourceUninstallers') && !hooks.includes('ResourceUninstallers') && !hooks.includes('ijipu_res_loop')],
  ['版本用资源自身版本（不是应用版本）', nsi.includes('!define RESOURCE_VERSION') && nsi.includes('"version": "${RESOURCE_VERSION}"') && !nsi.includes('/DVERSION=') && !build.includes('appVersion')],
  ['音色库随附 LICENSE：安装、写进 manifest 文件清单、配置都有', nsi.includes('!ifdef LICENSE_SRC') && nsi.includes('File "/oname=${LICENSE_FILENAME}" "${LICENSE_SRC}"') && nsi.includes('"${SUBDIR}/${LICENSE_FILENAME}"') && build.includes('/DLICENSE_SRC=') && (config.resources ?? []).filter((r) => r.type === 'SoundFont').every((r) => typeof r.license === 'string' && r.license.length > 0)],
  ['缺 license 的 SoundFont 被校验拒绝', validateResourceDescriptor({ ...sample, license: '' }).length > 0],
  ['构建脚本按规则生成文件名（不再有 iJipu-Assets_ 固定名）', build.includes("from './asset-naming.mjs'") && build.includes('resourceInstallerName(r.type, r.id, r.version)') && !build.includes('iJipu-Assets_')],
  ['命名函数示例：SoundFont-GeneralUserGS', resourceInstallerName('SoundFont', 'GeneralUserGS', '1.471.0') === 'iJipu-SoundFont-GeneralUserGS_1.471.0_x64-setup.exe'],
  ['命名函数示例：Tool-FFmpeg', resourceInstallerName('Tool', 'FFmpeg', '1.0.0') === 'iJipu-Tool-FFmpeg_1.0.0_x64-setup.exe'],
  ['资源描述校验：合法示例通过', validateResourceDescriptor(sample).length === 0],
  ['资源描述校验：小写 id / 未知类型 / 缺版本被拒', validateResourceDescriptor({ ...sample, id: 'generaluser' }).length > 0 && validateResourceDescriptor({ ...sample, type: 'Other' }).length > 0 && validateResourceDescriptor({ ...sample, version: '1.0' }).length > 0],
  ['中文界面 SimpChinese', nsi.includes('MUI_LANGUAGE "SimpChinese"')],
  ['主钩子仍保留旧 iJipuAssets 兼容', hooks.includes('Uninstall\\iJipuAssets')],
  ['主钩子不再删除共享音色库/工具目录', !hooks.includes('RMDir /r "$INSTDIR\\soundfonts"') && !hooks.includes('RMDir /r "$INSTDIR\\tools"') && !hooks.includes('ijipu_keep_assets')],
]

let failed = 0
for (const [label, ok] of checks) {
  console.log(`  ${ok ? '✓' : '✗'} ${label}`)
  if (!ok) failed++
}
if (failed > 0) {
  console.error(`\n[check-assets-installer] ${failed} 项失败`)
  process.exit(1)
}
console.log('\n[check-assets-installer] 全部通过 ✅')
