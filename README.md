<div align="center">

<img src="./src-tauri/icons/icon.png" width="96" alt="Harbor 应用图标" />

# Harbor

**本地优先的纯 SSH 桌面运维台。以服务器为唯一工作上下文，在同一个工作区内完成终端、文件、监控与 Docker 操作。**

[![Release](https://img.shields.io/github/v/release/SupremacySakura/ssh-ops-desktop?style=flat-square&color=E85D04&label=release)](https://github.com/SupremacySakura/ssh-ops-desktop/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/SupremacySakura/ssh-ops-desktop/ci.yml?branch=master&style=flat-square&label=ci)](https://github.com/SupremacySakura/ssh-ops-desktop/actions/workflows/ci.yml)
[![macOS](https://img.shields.io/badge/macOS-supported-111111?style=flat-square&logo=apple&logoColor=white)](#下载预编译版本)
[![Windows](https://img.shields.io/badge/Windows-supported-0078D6?style=flat-square&logo=windows&logoColor=white)](#下载预编译版本)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white)](#系统架构)
[![License](https://img.shields.io/badge/license-MIT-2D7D5B?style=flat-square)](./LICENSE)

简体中文 | [English](./README.en.md)

</div>

---

<div align="center">
  <img src="./docs/assets/harbor-monitor.png" alt="Harbor 系统监控工作区，使用 Calibrated Panel 设计" width="960" />
  <br />
  <sub>
    <i>系统监控工作区：使用合成服务器数据截取，展示 CPU / 内存 / 磁盘校准刻度、实时状态与 Top 10 进程。</i>
  </sub>
</div>

---

## 为什么是 Harbor？

日常维护多台 Linux 服务器时，终端、文件传输、资源监控和容器管理通常散落在四个工具里。Harbor 把服务器当作唯一一等公民：左侧选定服务器，右侧在同一个持续存活的工作区中完成终端、SFTP、监控与 Docker 操作。

它不依赖云账户或团队服务。服务器目录、连接状态与 UI 偏好保存在本地；密码、私钥与口令只进入操作系统凭据库；远程访问全部经过 Rust Core 的 SSH/SFTP 边界。

界面遵循 **Calibrated Panel**：暖灰外壳、炭黑文字、单一信号橙、1px 发丝线与等宽数字。视觉规则见 [`apps/desktop/DESIGN.md`](./apps/desktop/DESIGN.md)。

---

## 核心特性

| 能力 | 说明 |
| --- | --- |
| **服务器目录** | 按分组浏览、搜索、收藏置顶与最近连接排序；支持服务器与分组增删改。同一服务器工作区中的四个 Tab 始终挂载。 |
| **SSH Config 导入** | 预览 `~/.ssh/config` 中明确的 Host，跳过通配 Host、不完整条目、已存在项与批内重复项，再批量导入待配置服务器。不复制私钥、不信任主机指纹，也不执行 `Include`、`Match`、`ProxyJump`、`ProxyCommand` 等未实现语义。 |
| **多标签终端** | russh 建立 SSH 连接；支持多标签、resize、重连、粘贴确认与按服务器隔离的 IndexedDB 命令历史。每台服务器最多 8 个并发会话。 |
| **SFTP 文件管理** | 目录树、面包屑与文件列表；上传、下载、新建文件夹、文件与目录重命名、删除；文本文件经 Monaco 在线编辑并写回远程。上传与文件重命名使用无覆盖提交，部分失败会回滚。 |
| **系统监控** | CPU、内存、磁盘、负载与运行时间五张概览卡，近 5 分钟 CPU/内存曲线，以及可按 CPU 或内存排序的 Top 10 进程。每 2 秒采样，最多 150 个点，仅保存在内存中。 |
| **Docker 管理** | 列出容器名称、镜像、状态、端口与启动时间；查看日志；执行 start、stop、restart；exec 跳转到终端 Tab 并新建会话。 |
| **键盘优先** | `⌘K` / `Ctrl+K` 打开命令面板，可搜索服务器、添加服务器或打开 SSH Config 导入。 |
| **本地安全边界** | WebView 只能通过类型化 `CoreClient` 调用显式注册的 33 个 Tauri command；前端不直接执行 Shell 或文件系统操作。 |

---

## 系统架构

```text
┌──────────────────────────────────────────────────────────────┐
│ React 19 + TypeScript + Vite + Tailwind CSS v4 + Zustand     │
│ xterm.js · Monaco Editor · 四 Tab 常驻工作区                 │
└───────────────────────────┬──────────────────────────────────┘
                            │ typed CoreClient / Tauri IPC
┌───────────────────────────▼──────────────────────────────────┐
│ Tauri 2 Command Layer + 最小 Capability                       │
└───────────────────────────┬──────────────────────────────────┘
                            │
┌───────────────────────────▼──────────────────────────────────┐
│ Rust Core (Tokio)                                             │
│                                                              │
│  ssh-core            russh / russh-sftp / known_hosts        │
│  remote-adapters     Linux / systemd / Docker                │
│  persistence         SQLite + sqlx migrations                │
│  secrets             macOS Keychain / Windows Credential Mgr │
└───────────────────────────┬──────────────────────────────────┘
                            │ SSH / SFTP
                     ┌──────▼──────┐
                     │ Linux Server │
                     └─────────────┘
```

前端只负责呈现和交互，真实 SSH、SFTP、SQLite 与系统凭据库访问都在 Rust Core 内完成。详细边界见 [`docs/architecture/security-boundaries.md`](./docs/architecture/security-boundaries.md)。

---

## 快速开始

### 下载预编译版本

前往 [**GitHub Releases**](https://github.com/SupremacySakura/ssh-ops-desktop/releases/latest) 下载对应平台的安装包：

| 平台 | 安装包 |
| --- | --- |
| macOS Apple Silicon | `Harbor_*_aarch64.dmg` |
| macOS Intel | `Harbor_*_x64.dmg` |
| Windows x64 | `Harbor_*_x64-setup.exe`（NSIS）或 `Harbor_*_x64_*.msi` |

每个 Release 同时提供 `SHA256SUMS.txt`。下载后可在安装前校验：

```bash
shasum -a 256 -c SHA256SUMS.txt
```

当前安装包尚未接入 Apple Developer ID 公证与 Windows 代码签名：

- **macOS**：如遇 Gatekeeper 阻止，请在 Finder 中右键 `Harbor.app` 选择“打开”，或在确认校验和后移除隔离属性：

  ```bash
  xattr -dr com.apple.quarantine /Applications/Harbor.app
  ```

- **Windows**：如出现 SmartScreen 提示，请确认文件来自本仓库 Release 且 SHA-256 校验通过，再选择“更多信息 → 仍要运行”。

### 从源码运行

环境要求：

- Node.js 24（见 `.nvmrc`）
- pnpm 10.15.0
- Rust 1.97.1（`rustup` 会读取 `rust-toolchain.toml` 自动安装）
- macOS：Xcode Command Line Tools
- Windows：Microsoft C++ Build Tools 与 WebView2；完整依赖见 [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)

```bash
git clone https://github.com/SupremacySakura/ssh-ops-desktop.git
cd ssh-ops-desktop

corepack enable
corepack install --global pnpm@10.15.0
pnpm install

pnpm dev
```

`pnpm dev` 会启动 Vite 与 Tauri 开发窗口，并在本地应用数据目录创建 SQLite 数据库。

### 构建安装包

```bash
pnpm build:release
```

该命令启用 `src-tauri/tauri.release.conf.json` 的 bundle 配置，安装包输出到：

```text
target/release/bundle/
```

指定目标架构时会输出到对应 triple 目录，例如：

```bash
pnpm tauri build \
  --config src-tauri/tauri.release.conf.json \
  --target aarch64-apple-darwin \
  --bundles dmg
```

---

## 安全模型

| 边界 | 约束 |
| --- | --- |
| **系统凭据库** | 密码、私钥内容与口令只写入 macOS Keychain / Windows Credential Manager；SQLite 只保存可空 `secret_ref`。 |
| **主机身份** | 未知主机指纹阻断连接并要求显式确认；指纹变化默认阻断，确认与旧指纹绑定并以一次性条件更新替换。 |
| **WebView** | 只获得当前功能所需的 33 个 command 权限及 terminal/connection 事件监听权限；不开放 `shell:*`、`fs:*` 或 HTTP 通配能力。 |
| **远程路径** | 所有 SFTP 路径经过 `RemotePath::try_new`；操作前逐级检查 symlink，拒绝越界与静默跟随。 |
| **文件提交** | 上传与文件重命名使用无覆盖语义；部分失败回滚已提交内容，目录重命名明确提示 SFTP v3 竞态窗口。 |
| **失败关闭** | 未知主机、凭据库不可用或 SFTP 扩展缺失时失败关闭，不以静默降级绕过安全检查。 |

更完整的信任区域、命令面与测试边界见：

- [`docs/architecture/security-boundaries.md`](./docs/architecture/security-boundaries.md)
- [`docs/architecture/ssh-compatibility.md`](./docs/architecture/ssh-compatibility.md)
- [`docs/adr/0002-file-transfer-ipc-limits.md`](./docs/adr/0002-file-transfer-ipc-limits.md)

---

## 测试与验证

| 命令 | 覆盖范围 |
| --- | --- |
| `pnpm lint` | ESLint，零警告 |
| `pnpm typecheck` | 全仓 TypeScript 与集成测试类型 |
| `pnpm test` | 包测试与 workspace smoke |
| `pnpm test:integration` | 命令面、DTO 与跨边界集成测试 |
| `pnpm contracts:check` | Rust domain 与 Zod 契约一致性 |
| `pnpm test:e2e:renderer` | Playwright + Vite fixture + fake `CoreClient` |
| `cargo test --workspace` | Rust 领域、SSH/SFTP、数据库、适配器与命令测试 |
| `cargo clippy --workspace --all-targets -- -D warnings` | Rust 静态检查 |
| `pnpm verify:static` | lint + typecheck + rustfmt + clippy |

`pnpm test:e2e:renderer` 只证明 Vite、Chromium 与 fake `CoreClient` 边界，不替代 Tauri、系统 WebView、真实 SSH/SFTP、系统凭据库或人工验收证据。

---

## 项目结构

```text
ssh-ops-desktop/
├── apps/
│   └── desktop/              # React + Vite 桌面前端与 UI 设计文档
├── src-tauri/                # Tauri 入口、命令、Capability 与平台图标
├── crates/
│   ├── domain/               # Server/Group 领域模型、错误类型
│   ├── ssh-core/             # SSH/SFTP/连接管理/known_hosts
│   ├── remote-adapters/      # Linux/systemd/Docker 适配器
│   ├── persistence/          # SQLite、迁移与仓储
│   └── secrets/              # Keychain / Credential Manager 适配器
├── packages/
│   ├── config/               # 共享构建与类型配置
│   └── contracts/            # 前端 DTO 与 Zod Schema
├── tests/                    # smoke、集成与渲染进程 E2E
├── docs/                     # 架构、ADR、QA 与发布文档
├── CHANGELOG.md
└── LICENSE
```

---

## 常见问题

**macOS 提示应用已损坏或无法验证开发者？**

当前 DMG 未经过 Apple 公证。先核对 `SHA256SUMS.txt`，再右键应用选择“打开”，或按上文移除 quarantine 属性。

**Windows SmartScreen 阻止启动？**

确认安装包来自本仓库 Release 且 SHA-256 校验通过，然后选择“更多信息 → 仍要运行”。

**主机指纹变化后为什么无法连接？**

Harbor 不会静默信任变化的主机指纹。请先确认服务器确实重装或更换了主机密钥，再在连接流程中显式核对并更新信任。

**凭据库不可用时能否继续连接？**

不能。Harbor 会失败关闭并显示凭据库未就绪，不会把秘密回退写入 SQLite 或日志。

**渲染进程 E2E 通过是否代表真实 SSH 可用？**

不代表。E2E 使用 fake `CoreClient`；真实 SSH、SFTP、平台 WebView 与系统凭据库由 Rust 测试和人工验收覆盖。

---

## 参与贡献

欢迎提交 Issue 与 Pull Request。开始前请阅读 [`AGENTS.md`](./AGENTS.md) 中的仓库约定：

- 提交信息遵循 Conventional Commits，`scope` 使用英文小写 kebab-case，默认使用中文描述。
- 新增或修改 Tauri command 时，同步更新 invoke handler、命令 manifest、权限文件与 capability。
- 修改前端可见契约时，同步维护 Rust serde camelCase 输出、Zod Schema 与两侧契约测试。
- 安全相关问题不要在公开 Issue 中粘贴密码、私钥、Token、服务器地址或日志中的敏感字段。

更多文档：

- [系统架构与安全边界](./docs/architecture/security-boundaries.md)
- [SSH 兼容边界](./docs/architecture/ssh-compatibility.md)
- [验收矩阵](./docs/qa/harbor-acceptance-matrix.md)
- [发布流程](./docs/releasing.md)
- [领域术语表](./GLOSSARY.md)

维护者发布新版本前，请按 [`docs/releasing.md`](./docs/releasing.md) 更新版本号、变更日志、标签与安装包验证。

---

## 许可证

本项目采用 [MIT License](./LICENSE)。

Copyright (c) 2026 SupremacySakura
