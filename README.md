# design-md GUI

`design.md` を入力すると、デザインとして意味のある情報だけを抽出して右ペインにライブプレビューします。

## 構成

| パッケージ | 説明 |
|------------|------|
| [`packages/design-md-core`](packages/design-md-core) | Design Model 型、パース、検証 |
| [`packages/design-md-preview`](packages/design-md-preview) | React プレビューコンポーネント |
| [`apps/design-md-app`](apps/design-md-app) | Vite + React Web アプリ |

## 開発

```bash
npm install
npm run dev
```

デスクトップ（Tauri）や Obsidian Vault 連携の将来スコープは [`docs/DESKTOP_SCOPE.md`](docs/DESKTOP_SCOPE.md) を参照。
