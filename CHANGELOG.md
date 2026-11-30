# 更新日志

本文件记录 Harbor 每个公开版本的差异。安装包、校验和与升级说明以对应的 GitHub Release 为准。

## [v0.1.0] - 2026-11-30

Harbor 首个公开版本。以服务器为唯一工作上下文，在同一个桌面工作区内完成服务器目录、终端、文件、监控与 Docker 操作。

### 核心能力

- **服务器目录与 SSH Config 导入**：支持分组、搜索、收藏与最近连接排序；可预览并批量导入 `~/.ssh/config` 中明确的 Host，不复制私钥、不隐式信任主机指纹。
- **SSH 终端**：基于 russh 建立连接；支持多标签、终端 resize、重连、粘贴确认与按服务器隔离的命令历史。每台服务器最多 8 个并发会话。
- **SFTP 文件管理**：目录树、上传、下载、新建目录、文件与目录重命名、删除，以及 Monaco 文本编辑。上传与文件重命名使用无覆盖提交，部分失败时回滚已提交内容。
- **系统监控**：CPU、内存、磁盘、负载与运行时间概览，近 5 分钟曲线，以及可按 CPU 或内存排序的 Top 10 进程。
- **Docker 管理**：容器列表、日志、start、stop、restart 与 exec 终端；exec 复用当前连接的终端会话边界。
- **工作区状态保持**：终端、文件、监控与 Docker 四个 Tab 始终挂载，切换 Tab 或服务器不会销毁终端、文件草稿或监控采样状态。
- **命令面板**：通过 `⌘K` / `Ctrl+K` 搜索服务器、添加服务器或打开 SSH Config 导入。

### 安全与可靠性

- 密码、私钥口令与 Token 只写入 macOS Keychain 或 Windows Credential Manager；SQLite 仅保存可空的 `secret_ref`。
- 未知主机指纹阻断连接，指纹变化必须显式确认；已信任指纹保存在本地 `known_host_keys` 表。
- WebView 只获得当前 33 个 Tauri command 及事件监听所需的最小 capability；前端不直接执行 Shell 或文件系统操作。
- 所有远程路径经过 Rust 侧校验；文件写入、删除、重命名与 Docker 操作均有明确的状态与错误边界。

### 发布与验证

- 发布工作流构建 macOS Apple Silicon / Intel DMG，以及 Windows NSIS 与 MSI 安装包。
- 每个安装包通过 GitHub Release 发布，并附带 `SHA256SUMS.txt` 校验和。
- CI 覆盖 TypeScript、渲染进程 E2E、Rust、跨边界契约与 debug Tauri 构建；真实 SSH、系统凭据库与平台 WebView 仍需人工验收。
