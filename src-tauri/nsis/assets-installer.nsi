;
; assets-installer.nsi — 单个资源文件的独立安装器（2026-12-28 统一共享目录）
;
; 规则：**一个安装包只装一个资源文件**；文件名必须是
;   iJipu-<Type>-<ResourceId>_<ResourceVersion>_<Arch>-setup.exe
; 具体见 scripts/asset-naming.mjs 与 docs/INSTALLER-NAMING.md。
;
; 资源统一装到 `%LOCALAPPDATA%\iJipuData`：
;   soundfonts/、tools/  资源文件
;   bin/ijipu-resource.exe  共享卸载器（所有资源安装包都带一份，覆盖即更新）
;   manifests/<id>.manifest.json  自己的文件清单（共享卸载器只按它删文件）
; 不依赖爱记谱主程序；卸载入口是共享卸载器，不再生成独立 uninst-*.exe。
;
; 构建：node scripts/build-assets-installer.mjs（调用 Tauri 的 makensis）
; 必需参数：
;   -DTYPE=SoundFont|Tool  资源类型
;   -DRESOURCE_ID=...      资源标识（ASCII，如 GeneralUserGS）
;   -DRESOURCE_NAME=...    安装器里显示的资源名（如 General User GS）
;   -DSUBDIR=soundfonts    共享目录下的子目录
;   -DFILENAME=...         安装后的文件名
;   -DSOURCE=...           源文件绝对路径
;   -DHELPER_SRC=...       共享卸载器 ijipu-resource.exe 的绝对路径
; Optional:
;   -DRESOURCE_VERSION=<x.y.z> 资源自身版本（默认 0.1.0；不是应用版本）
;   -DOUTFILE=<path>       默认 iJipu-${TYPE}-${RESOURCE_ID}_${RESOURCE_VERSION}_x64-setup.exe
;
Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user

!include MUI2.nsh
!include LogicLib.nsh

!ifndef TYPE
  !error "缺少 -DTYPE=SoundFont|Tool"
!endif
!ifndef RESOURCE_ID
  !error "缺少 -DRESOURCE_ID=<ASCII id>"
!endif
!ifndef RESOURCE_NAME
  !error "缺少 -DRESOURCE_NAME=<显示名>"
!endif
!ifndef SUBDIR
  !error "缺少 -DSUBDIR=<soundfonts|tools|models>"
!endif
!ifndef FILENAME
  !error "缺少 -DFILENAME=<安装后的文件名>"
!endif
!ifndef SOURCE
  !error "缺少 -DSOURCE=<源文件路径>"
!endif
!ifndef HELPER_SRC
  !error "缺少 -DHELPER_SRC=<共享卸载器路径>"
!endif
; 第三方资源必须随附许可：构建脚本对 SoundFont 强制传入 -DLICENSE_SRC
!ifdef LICENSE_SRC
  !ifndef LICENSE_FILENAME
    !define LICENSE_FILENAME "LICENSE-${RESOURCE_ID}.txt"
  !endif
!endif
!ifndef RESOURCE_VERSION
  !define RESOURCE_VERSION "0.1.0"
!endif
!ifndef OUTFILE
  !define OUTFILE "iJipu-${TYPE}-${RESOURCE_ID}_${RESOURCE_VERSION}_x64-setup.exe"
!endif

; 类型中文名（安装器 UI；文件名只用 ASCII 的 TYPE）
!if "${TYPE}" == "SoundFont"
  !define TYPE_CN "音色库"
!else if "${TYPE}" == "Tool"
  !define TYPE_CN "工具"
!else
  !error "TYPE 只支持 SoundFont / Tool"
!endif

!define APP_NAME "爱记谱・iJipu ${TYPE_CN}・${RESOURCE_NAME}"
!define APP_KEY "iJipuAsset-${RESOURCE_ID}"
!define DATA_ROOT "$LOCALAPPDATA\iJipuData"
!define HELPER "$LOCALAPPDATA\iJipuData\bin\ijipu-resource.exe"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_KEY}"
!define MANIFEST "$LOCALAPPDATA\iJipuData\manifests\${RESOURCE_ID}.manifest.json"

Name "${APP_NAME}"
Caption "${APP_NAME} ${RESOURCE_VERSION}"
OutFile "${OUTFILE}"
InstallDir "${DATA_ROOT}"
ShowInstDetails show

!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "${APP_NAME}"
!define MUI_WELCOMEPAGE_TEXT "这个安装包为 iJipu 系列应用补充${TYPE_CN}：${RESOURCE_NAME}。$\r$\n$\r$\n只装这一个资源文件（含第三方许可），装到所有应用共用的数据目录。$\r$\n$\r$\n不需要的资源不必下载。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_LANGUAGE "SimpChinese"

Section "${TYPE_CN}：${RESOURCE_NAME}" SecResource
  SetOutPath "${DATA_ROOT}\${SUBDIR}"
  File "/oname=${FILENAME}" "${SOURCE}"
  !ifdef LICENSE_SRC
  File "/oname=${LICENSE_FILENAME}" "${LICENSE_SRC}"
  !endif
SectionEnd

Section "-共享卸载器" SecHelper
  SetOutPath "${DATA_ROOT}\bin"
  File "/oname=ijipu-resource.exe" "${HELPER_SRC}"
SectionEnd

Section "-共享清单与卸载信息" SecManifest
  SetOutPath "$LOCALAPPDATA\iJipuData\manifests"
  FileOpen $0 "${MANIFEST}" w
  FileWrite $0 "{$\r$\n"
  FileWrite $0 '  "schemaVersion": 1,$\r$\n'
  FileWrite $0 '  "id": "${RESOURCE_ID}",$\r$\n'
  FileWrite $0 '  "displayName": "${APP_NAME}",$\r$\n'
  FileWrite $0 '  "version": "${RESOURCE_VERSION}",$\r$\n'
  FileWrite $0 '  "publisher": "蜗牛🐌",$\r$\n'
  FileWrite $0 '  "uninstallKey": "${APP_KEY}",$\r$\n'
  FileWrite $0 '  "files": [$\r$\n'
  FileWrite $0 '    "${SUBDIR}/${FILENAME}"'
  !ifdef LICENSE_SRC
  FileWrite $0 ','
  FileWrite $0 "$\r$\n"
  FileWrite $0 '    "${SUBDIR}/${LICENSE_FILENAME}"'
  !endif
  FileWrite $0 "$\r$\n"
  FileWrite $0 '  ]$\r$\n'
  FileWrite $0 "}$\r$\n"
  FileClose $0

  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${RESOURCE_VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "蜗牛🐌"
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "${DATA_ROOT}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "${HELPER},0"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"${HELPER}" uninstall ${RESOURCE_ID}'
  WriteRegStr HKCU "${UNINSTKEY}" "QuietUninstallString" '"${HELPER}" uninstall ${RESOURCE_ID} --quiet'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
SectionEnd
