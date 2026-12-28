# 共享资源目录与统一卸载（2026-12-28）

> 本文是桌面端共享资源的唯一口径。音色库、工具、BP 模型都放在所有 iJipu 应用共用的目录里，不再依赖主程序安装目录。

## 一、目录

根目录固定为 `%LOCALAPPDATA%\iJipuData\`：

| 子目录 / 文件 | 用途 |
|---|---|
| `soundfonts\` | 音色库（`.sf2` / `.sf3`）与随资源许可 |
| `tools\` | 工具资源（如 FFmpeg） |
| `models\bp\` | 爱扒谱分离模型与 ONNX Runtime |
| `bin\ijipu-resource.exe` | 共享资源卸载器（所有资源安装包都带一份，覆盖即更新） |
| `manifests\<id>.manifest.json` | 每个资源自己的文件清单与卸载信息 |

`%LOCALAPPDATA%\iJipuData\` 是资源目录，不是任何应用的安装目录，也不随主程序卸载。

## 二、各应用怎么读

- **爱记谱（JP）**：试听音色库只扫共享 `soundfonts\`；主程序安装目录不再作为音色库来源。
- **爱出片（CP）**：导出的音色库列表只扫共享 `soundfonts\`。
- **爱扒谱（BP）**：分离模型与 ONNX Runtime 从共享 `models\bp\` 读取；分轨输出目录不变。
- **爱管谱（GP）/ 爱识谱（SP）**：不使用音色库文件。

## 三、资源安装器

- 资源安装器与模型安装器直接装进共享目录，**不再寻找 `ijipu.exe`、不再依赖主程序安装目录**。
- 每个资源写自己的 manifest，源码里维护卸载键；卸载入口指向共享卸载器：
  `ijipu-resource.exe uninstall <id>`。
- 共享卸载器只删除该 manifest 列出的文件/许可与清单，再删除自己的卸载项；不动用户自己放进共享目录的其它文件。
- 主程序卸载只删程序；即使选择「完全卸载」，也**不删**共享资源目录。共享资源由各自的卸载入口单独删除；旧的独立模型安装器在首次运行新安装包时自动移除。

## 四、从旧位置迁移

`ijipu-migrate.exe`（源码在 `ijipu/tools/ijipu-resource`，打包时随 `resources/bin/` 提供）负责一次性迁移：

1. 把主程序安装目录与旧 `%APPDATA%\com.ijipu.app\soundfonts\` 里的音色库/许可移到共享 `soundfonts\`；
2. 把旧安装目录的 `tools\` 移到共享 `tools\`；
3. 把 BP 的 `%APPDATA%\com.ijipu.bp\models\` 移到共享 `models\bp\`；
4. 把旧资源清单转成共享 manifest，并把已有卸载项改指向共享卸载器；
5. 把迁移助手放到共享 `bin\`。迁移不改版本号、不推送、不发版。

同名目标已存在时保留旧文件并跳过，不覆盖。迁移程序不内置在主程序里，由单独的迁移工具执行。

## 五、验证

- `cd ijipu && npm run check:assets`：21 项资源安装器规则全过。
- 安装后检查共享目录、manifest 与卸载注册表项（`UninstallString` 指向 `ijipu-resource.exe`）。
- 用一次性测试资源验证共享卸载器：只删清单文件、清单和卸载项，空目录一并清理。
