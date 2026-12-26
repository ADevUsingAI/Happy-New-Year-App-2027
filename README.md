# もこ福 2027

「もこもこ遊んで、福をひく。」ひつじ年のお正月を楽しむ、5つのミニゲームと1日1回のおみくじを収録したPWAです。

## 公開方法（GitHub Pages）

1. GitHubでこのリポジトリの **Settings → Pages** を開きます。
2. **Build and deployment → Source** を `GitHub Actions` にします。
3. `main` ブランチへ push すると `.github/workflows/deploy.yml` が自動で公開します。
4. 公開URLは Settings → Pages の `Visit site` から確認できます。

## ファイル構成

- `index.html` — SPAの画面構造
- `styles.css` — ライト／ダークテーマ、レスポンシブUI、アニメーション
- `app.js` — 5ゲーム、おみくじ、Web Audio、Canvas描画、状態管理
- `manifest.json` — PWAマニフェスト
- `sw.js` — バージョン付きキャッシュファーストService Worker
- `icon.svg` — 外部画像に依存しないアプリアイコン

## データとプライバシー

おみくじ結果、各ゲームの自己ベスト、サウンド設定はブラウザーの `localStorage` に保存されます。アカウント登録、外部API、外部音源、外部画像は使用しません。サイトデータを消去すると保存内容も消えます。おみくじの日付は端末のローカル日付を使用するため、端末時刻の変更をサーバー側で検知・防止する仕組みではありません。

## 開発メモ

Service Workerのキャッシュを更新するときは `sw.js` の `CACHE_NAME` のバージョンを上げてください。公開後はブラウザーのPWAキャッシュを更新してから動作確認してください。
