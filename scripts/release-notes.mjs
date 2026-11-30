#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'node:fs';

const [command, tag, output] = process.argv.slice(2);
const repository =
  process.env.GITHUB_REPOSITORY || 'SupremacySakura/ssh-ops-desktop';

function fail(message) {
  console.error(`release-notes: ${message}`);
  process.exit(1);
}

function readPackageVersion() {
  const cargo = readFileSync('src-tauri/Cargo.toml', 'utf8');
  let inPackage = false;
  let version;

  for (const line of cargo.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === '[package]') {
      inPackage = true;
      continue;
    }
    if (inPackage && trimmed.startsWith('[')) {
      break;
    }
    if (inPackage) {
      const match = /^version\s*=\s*"([^"]+)"/.exec(trimmed);
      if (match) {
        version = match[1];
        break;
      }
    }
  }

  if (!version) {
    fail('无法从 src-tauri/Cargo.toml 读取 package version');
  }
  return version;
}

function readTauriVersion() {
  const config = JSON.parse(readFileSync('src-tauri/tauri.conf.json', 'utf8'));
  if (typeof config.version !== 'string' || config.version.length === 0) {
    fail('src-tauri/tauri.conf.json 缺少 version');
  }
  return config.version;
}

function verifyTag() {
  const match = /^v(\d+\.\d+\.\d+)$/.exec(tag ?? '');
  if (!match) {
    fail(`发布标签必须是稳定的 SemVer，例如 v0.1.0；收到 ${tag ?? '<empty>'}`);
  }

  const version = match[1];
  const tauriVersion = readTauriVersion();
  const packageVersion = readPackageVersion();

  if (tauriVersion !== version || packageVersion !== version) {
    fail(
      `版本不一致：tag=${version} tauri.conf.json=${tauriVersion} Cargo.toml=${packageVersion}`,
    );
  }

  console.log(`release version verified: ${tag}`);
}

function extractNotes() {
  const changelog = readFileSync('CHANGELOG.md', 'utf8');
  const start = changelog.indexOf(`## [${tag}]`);
  if (start < 0) {
    fail(`CHANGELOG.md 缺少 ${tag} 的版本段落`);
  }

  const next = changelog.indexOf('\n## [', start + 1);
  const section = changelog.slice(start, next < 0 ? undefined : next).trim();
  const readmeUrl = `https://github.com/${repository}/blob/${tag}/README.md`;
  const notes = [
    section,
    '',
    '---',
    `> 完整安装步骤、构建方式、安全边界与常见问题请查阅 [README.md](${readmeUrl})。`,
    '',
  ].join('\n');

  if (output) {
    writeFileSync(output, notes, 'utf8');
    console.log(`release notes written: ${output}`);
  } else {
    process.stdout.write(notes);
  }
}

if (command === 'verify') {
  verifyTag();
} else if (command === 'notes') {
  if (!tag) {
    fail('notes 命令需要发布标签');
  }
  extractNotes();
} else {
  fail('用法：node scripts/release-notes.mjs <verify|notes> <tag> [output]');
}
