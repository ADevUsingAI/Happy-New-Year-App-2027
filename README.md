# もこ福 2027

「もこもこ遊んで、福をひく。」ひつじ年のお正月を楽しむ、5つのミニゲームと1日1回のおみくじを収録したPWAです。

## 公開状況

GitHub Actions の Pages デプロイは成功しています。
公開URL: https://adevusingai.github.io/Happy-New-Year-App-2027/

## ファイル構成

- `index.html` — SPAの画面構造
- `app.js` — PWA起動ローダー
- `styles.css` — スタイルのエントリーポイント
- `app.bundle.gz` — ゲーム本体とCSSをまとめたgzip配信バンドル
- `manifest.json` — PWAマニフェスト
- `sw.js` — バージョン付きキャッシュファーストService Worker
- `icon.svg` — 外部画像に依存しないアプリアイコン
- `.github/workflows/deploy.yml` — GitHub Pages自動デプロイ

## ソースコード

配布用ZIPには、圧縮前の編集可能な `app.js` / `styles.css` と、HTML・PWA設定・アイコン・デプロイ定義を収録しています。GitHub Pagesでは起動時のリクエストを減らすため、ゲーム本体とCSSをgzipバンドルとして一括取得します。

## データとプライバシー

おみくじ結果、各ゲームの自己ベスト、サウンド設定はブラウザーの `localStorage` に保存されます。アカウント登録、外部API、外部音源、外部画像は使用しません。サイトデータを消去すると保存内容も消えます。おみくじの日付は端末のローカル日付を使用するため、端末時刻の変更をサーバー側で検知・防止する仕組みではありません。

## 開発メモ

Service Workerのキャッシュを更新するときは `sw.js` の `CACHE_NAME` のバージョンを上げてください。ブラウザーに古いファイルが残る場合はサイトデータまたはService Workerのキャッシュを更新してください。
