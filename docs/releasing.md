# Harbor 发布流程

Harbor 使用 GitHub Actions 的 tag 工作流发布桌面安装包。发布由 `vX.Y.Z` 标签触发，不依赖本地打包产物。

## 发布前

1. 同步更新以下版本号：
   - `src-tauri/tauri.conf.json` 的 `version`
   - `src-tauri/Cargo.toml` 的 `[package].version`
2. 在 `CHANGELOG.md` 添加 `## [vX.Y.Z] - YYYY-MM-DD` 段落，说明相对上一版本的差异。
3. 运行提交前检查：

   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm test:integration
   pnpm test:e2e:renderer
   cargo fmt --check
   cargo clippy --workspace --all-targets -- -D warnings
   cargo test --workspace
   pnpm build:desktop
   ```

4. 验证标签与应用版本一致：

   ```bash
   node scripts/release-notes.mjs verify vX.Y.Z
   ```

## 创建标签与 Release

提交改动后创建附注标签并推送：

```bash
git tag -a vX.Y.Z -m "Harbor vX.Y.Z"
git push origin master
git push origin vX.Y.Z
```

标签推送会触发 `.github/workflows/release.yml`：

- 构建 macOS Apple Silicon `aarch64` DMG
- 构建 macOS Intel `x64` DMG
- 构建 Windows x64 NSIS 安装器与 MSI
- 汇总安装包并生成 `SHA256SUMS.txt`
- 根据 `CHANGELOG.md` 创建或更新 GitHub Release

工作流也可在标签已存在后手动重跑：

```bash
gh workflow run release.yml -f tag=vX.Y.Z
```

## 签名与凭据

当前发布工作流不读取 Apple 签名证书、公证凭据或 Windows 代码签名密钥，生成的安装包未签名。首次启动时的 Gatekeeper / SmartScreen 提示属于预期行为，README 提供了对应说明。

如后续接入平台签名，应通过 GitHub Actions Secrets 注入证书，并保持工作流权限为 `contents: read`；只有发布 job 获得 `contents: write`。不得把证书、密码或 Token 提交到仓库。

## 发布后检查

- Release 包含两个 macOS DMG、一个 Windows MSI、一个 Windows NSIS 安装器与 `SHA256SUMS.txt`。
- Release Notes 与 `CHANGELOG.md` 对应版本一致。
- 下载安装包后校验：

  ```bash
  shasum -a 256 -c SHA256SUMS.txt
  ```

- 在 macOS 与 Windows 各执行一次安装、首次启动、Keychain / Credential Manager 读写和真实 SSH 连接验收。
