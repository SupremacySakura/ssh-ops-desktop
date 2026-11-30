<div align="center">

<img src="./src-tauri/icons/icon.png" width="96" alt="Harbor application icon" />

# Harbor

**A local-first SSH desktop operations workspace. Treat each server as the single source of context and handle terminal, files, monitoring, and Docker in one persistent workspace.**

[![Release](https://img.shields.io/github/v/release/SupremacySakura/ssh-ops-desktop?style=flat-square&color=E85D04&label=release)](https://github.com/SupremacySakura/ssh-ops-desktop/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/SupremacySakura/ssh-ops-desktop/ci.yml?branch=master&style=flat-square&label=ci)](https://github.com/SupremacySakura/ssh-ops-desktop/actions/workflows/ci.yml)
[![macOS](https://img.shields.io/badge/macOS-supported-111111?style=flat-square&logo=apple&logoColor=white)](#download-prebuilt-releases)
[![Windows](https://img.shields.io/badge/Windows-supported-0078D6?style=flat-square&logo=windows&logoColor=white)](#download-prebuilt-releases)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white)](#architecture)
[![License](https://img.shields.io/badge/license-MIT-2D7D5B?style=flat-square)](./LICENSE)

[简体中文](./README.md) | English

</div>

---

<div align="center">
  <img src="./docs/assets/harbor-monitor.png" alt="Harbor monitoring workspace using the Calibrated Panel design" width="960" />
  <br />
  <sub>
    <i>Monitoring workspace captured with synthetic server data, showing calibrated CPU, memory, and disk scales, live status, and the Top 10 process table.</i>
  </sub>
</div>

---

## Why Harbor?

Maintaining multiple Linux servers usually means switching between a terminal, an SFTP client, a monitoring tool, and a Docker UI. Harbor makes the server the primary workspace: select a server on the left, then work with the terminal, files, monitoring, and Docker in one persistent context on the right.

It does not depend on a cloud account or team service. The server catalog, connection settings, and UI preferences stay local. Passwords, private keys, and passphrases are stored only in the operating system credential store, while all remote access passes through the Rust Core SSH/SFTP boundary.

The interface follows **Calibrated Panel**: a warm-grey shell, charcoal type, one signal orange, 1px hairlines, and tabular numerals. See [`apps/desktop/DESIGN.md`](./apps/desktop/DESIGN.md) for the visual system.

---

## Features

| Capability | Description |
| --- | --- |
| **Server catalog** | Browse by group, search, pin favorites, and sort by recent connections. Servers and groups can be created, edited, and deleted. All four tabs remain mounted for each server workspace. |
| **SSH Config import** | Preview explicit `Host` entries from `~/.ssh/config`, skip wildcard or incomplete entries, existing servers, and duplicates, then import the selected servers for credential setup. Private keys are not copied, host keys are not trusted, and unsupported `Include`, `Match`, `ProxyJump`, or `ProxyCommand` semantics are not executed. |
| **Multi-tab terminal** | SSH through russh with tabs, resize, reconnect, paste confirmation, and per-server IndexedDB command history. Each server supports up to eight concurrent sessions. |
| **SFTP file manager** | Directory tree, breadcrumbs, and file listings; upload, download, create folder, rename files and directories, and delete. Text files can be edited in Monaco and saved back to the server. Uploads and file renames use no-overwrite commits with rollback on partial failure. |
| **System monitoring** | CPU, memory, disk, load, and uptime cards; five-minute CPU/memory charts; and Top 10 processes sortable by CPU or memory. Samples every two seconds, capped at 150 points in memory only. |
| **Docker management** | List containers with name, image, state, ports, and creation time; view logs; start, stop, and restart; exec into a new terminal tab. |
| **Keyboard-first workflow** | Open the command palette with `⌘K` / `Ctrl+K` to search servers, add a server, or start an SSH Config import. |
| **Local security boundary** | The WebView can only call 33 explicitly registered Tauri commands through the typed `CoreClient`; it never executes Shell commands or filesystem operations directly. |

---

## Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│ React 19 + TypeScript + Vite + Tailwind CSS v4 + Zustand     │
│ xterm.js · Monaco Editor · persistent four-tab workspace     │
└───────────────────────────┬──────────────────────────────────┘
                            │ typed CoreClient / Tauri IPC
┌───────────────────────────▼──────────────────────────────────┐
│ Tauri 2 command layer + minimal capabilities                  │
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
                     ┌──────▼───────┐
                     │ Linux Server │
                     └──────────────┘
```

The frontend owns presentation and interaction. Real SSH, SFTP, SQLite, and credential-store access stay inside Rust Core. See [`docs/architecture/security-boundaries.md`](./docs/architecture/security-boundaries.md) for the detailed trust model.

---

## Quick Start

### Download prebuilt releases

Open [**GitHub Releases**](https://github.com/SupremacySakura/ssh-ops-desktop/releases/latest) and choose the installer for your platform:

| Platform | Asset |
| --- | --- |
| macOS Apple Silicon | `Harbor_*_aarch64.dmg` |
| macOS Intel | `Harbor_*_x64.dmg` |
| Windows x64 | `Harbor_*_x64-setup.exe` (NSIS) or `Harbor_*_x64_*.msi` |

Each release includes `SHA256SUMS.txt`. Verify the download before installing:

```bash
shasum -a 256 -c SHA256SUMS.txt
```

The installers are not yet notarized by Apple or code-signed for Windows:

- **macOS** — if Gatekeeper blocks the app, right-click `Harbor.app` in Finder and choose **Open**, or remove the quarantine attribute after verifying the checksum:

  ```bash
  xattr -dr com.apple.quarantine /Applications/Harbor.app
  ```

- **Windows** — if SmartScreen appears, confirm the file came from this repository, verify its SHA-256, then choose **More info → Run anyway**.

### Build from source

Requirements:

- Node.js 24 (see `.nvmrc`)
- pnpm 10.15.0
- Rust 1.97.1 (`rustup` installs it from `rust-toolchain.toml`)
- macOS: Xcode Command Line Tools
- Windows: Microsoft C++ Build Tools and WebView2; see [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for the full list

```bash
git clone https://github.com/SupremacySakura/ssh-ops-desktop.git
cd ssh-ops-desktop

corepack enable
corepack install --global pnpm@10.15.0
pnpm install

pnpm dev
```

`pnpm dev` starts Vite and the Tauri development window and creates the SQLite database in the local application data directory.

### Build installers

```bash
pnpm build:release
```

This enables the bundle configuration in `src-tauri/tauri.release.conf.json`. Installers are written under:

```text
target/release/bundle/
```

When a target triple is specified, output goes to the matching directory:

```bash
pnpm tauri build \
  --config src-tauri/tauri.release.conf.json \
  --target aarch64-apple-darwin \
  --bundles dmg
```

---

## Security Model

| Boundary | Constraint |
| --- | --- |
| **System credential store** | Passwords, private-key material, and passphrases are written only to macOS Keychain or Windows Credential Manager. SQLite stores only a nullable `secret_ref`. |
| **Host identity** | Unknown host keys block the connection until explicitly trusted. Changed keys block by default; confirmation is bound to the previous fingerprint and applied with a one-time conditional update. |
| **WebView** | Only the 33 commands required by current features and the terminal/connection event listeners are allowed. `shell:*`, `fs:*`, and wildcard HTTP capabilities are not exposed. |
| **Remote paths** | Every SFTP path passes through `RemotePath::try_new`. Symlinks are checked component by component; traversal and silent symlink following are rejected. |
| **File commits** | Uploads and file renames use no-overwrite semantics, with rollback on partial failure. Directory renames explicitly report the SFTP v3 race window. |
| **Fail closed** | Unknown hosts, unavailable credential stores, and missing SFTP extensions fail closed instead of silently weakening a security check. |

Further reading:

- [`docs/architecture/security-boundaries.md`](./docs/architecture/security-boundaries.md)
- [`docs/architecture/ssh-compatibility.md`](./docs/architecture/ssh-compatibility.md)
- [`docs/adr/0002-file-transfer-ipc-limits.md`](./docs/adr/0002-file-transfer-ipc-limits.md)

---

## Testing

| Command | Scope |
| --- | --- |
| `pnpm lint` | ESLint with zero warnings |
| `pnpm typecheck` | All TypeScript and integration-test types |
| `pnpm test` | Package tests and workspace smoke |
| `pnpm test:integration` | Command surface, DTOs, and cross-boundary integration |
| `pnpm contracts:check` | Rust domain and Zod contract parity |
| `pnpm test:e2e:renderer` | Playwright + Vite fixture + fake `CoreClient` |
| `cargo test --workspace` | Rust domain, SSH/SFTP, database, adapters, and commands |
| `cargo clippy --workspace --all-targets -- -D warnings` | Rust static analysis |
| `pnpm verify:static` | lint + typecheck + rustfmt + clippy |

`pnpm test:e2e:renderer` covers Vite, Chromium, and the fake `CoreClient` boundary only. It does not replace evidence from Tauri, the system WebView, real SSH/SFTP, the operating-system credential store, or manual acceptance.

---

## Project Layout

```text
ssh-ops-desktop/
├── apps/
│   └── desktop/              # React + Vite frontend and UI design docs
├── src-tauri/                # Tauri entry, commands, capabilities, platform icons
├── crates/
│   ├── domain/               # Server/Group domain models and errors
│   ├── ssh-core/             # SSH/SFTP/connection management/known_hosts
│   ├── remote-adapters/      # Linux/systemd/Docker adapters
│   ├── persistence/          # SQLite, migrations, and repositories
│   └── secrets/              # Keychain / Credential Manager adapters
├── packages/
│   ├── config/               # Shared build and TypeScript configuration
│   └── contracts/            # Frontend DTOs and Zod schemas
├── tests/                    # Smoke, integration, and renderer E2E
├── docs/                     # Architecture, ADRs, QA, and release docs
├── CHANGELOG.md
└── LICENSE
```

---

## Troubleshooting

**macOS says the app is damaged or cannot verify the developer.**

The DMG is not notarized by Apple yet. Verify `SHA256SUMS.txt`, then right-click the app and choose **Open**, or remove the quarantine attribute as described above.

**Windows SmartScreen blocks the app.**

Confirm the installer came from this repository and its SHA-256 matches, then choose **More info → Run anyway**.

**Why does a changed host key block the connection?**

Harbor never silently trusts a changed host key. Confirm that the server was reinstalled or rotated its key, then review and explicitly update the trust record in the connection flow.

**Can Harbor connect when the credential store is unavailable?**

No. Harbor fails closed and reports the credential store as unavailable; secrets are never written to SQLite or logs as a fallback.

**Does a passing renderer E2E run prove real SSH works?**

No. E2E uses a fake `CoreClient`. Real SSH, SFTP, platform WebViews, and credential stores are covered by Rust tests and manual acceptance.

---

## Contributing

Issues and pull requests are welcome. Read [`AGENTS.md`](./AGENTS.md) before contributing:

- Use Conventional Commits with a lowercase English kebab-case scope; Chinese subjects and bodies are the repository default.
- When adding or changing a Tauri command, update the invoke handler, command manifest, permission files, and capability together.
- When changing a frontend-visible contract, update the Rust serde camelCase output, Zod schema, and contract tests on both sides.
- Do not paste passwords, private keys, tokens, server addresses, or sensitive log fields into public issues.

More documentation:

- [Security boundaries](./docs/architecture/security-boundaries.md)
- [SSH compatibility](./docs/architecture/ssh-compatibility.md)
- [Acceptance matrix](./docs/qa/harbor-acceptance-matrix.md)
- [Release process](./docs/releasing.md)
- [Domain glossary](./GLOSSARY.md)

Before publishing a release, follow [`docs/releasing.md`](./docs/releasing.md) to update versions, the changelog, the tag, and installer verification.

---

## License

Harbor is licensed under the [MIT License](./LICENSE).

Copyright (c) 2026 SupremacySakura
