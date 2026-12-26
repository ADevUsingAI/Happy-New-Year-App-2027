# もこ福 — ひつじと過ごす、小さなひととき

**20種類のミニゲーム、毎日のおみくじ、音にこだわった、軽量で落ち着いたPWA。**

## 公開版

https://adevusingai.github.io/Happy-New-Year-App-2027/

## ソース一式

`mokofuku-2027-redesign.zip` は編集可能なHTML / CSS / JavaScript / PWA設定 / アイコン / QAレポートを含む完全ソースです。このリポジトリでは、GitHubに大きなバイナリを置かずに済むよう、ZIPのBase64を `.source-parts/` に分割して保存しています。

ローカルでZIPを復元する場合（Bash / Git Bash）:

```bash
bash rebuild-source.sh
```

GitHub Actionsは同じ再構築とZIP整合性チェックを実行してから、ZIPを展開してGitHub Pagesに公開します。公開内容はこのZIPと一致します。

## 20のミニゲーム

ジャンプ、毛刈り、餅つきリズム、神経衰弱、黄金の羊さがし、連打、反応、音あて、数かぞえ、数字並べ、雪玉よけ、おもち積み、星くずキャッチ、色あわせ、星座記憶、迷路、ぴたりストップ、ことばづくり、影あて、一筆書き。

## 設計上の特徴

- モバイル優先、タッチしやすい操作、読みやすい文字階層、ライト／ダークテーマ
- 「あそぶ」「お気に入り」「記録」の3つの主要画面
- ゲーム状態を共通セッションに集約し、画面遷移時にアニメーションループを停止
- ページが隠れた際は自動一時停止し、復帰時に再開操作を求める
- Web Audio APIによるオリジナル効果音。外部音源・外部フォント・外部APIなし
- 記録は端末内のlocalStorageに保存。アカウント・追跡SDKなし
- Service Workerによるオフラインキャッシュ

## 検証状況

Chromiumで20ゲームの画面起動・描画・一時停止・終了を確認。タップ得点、毛刈り、迷路クリア、結果表示、おみくじ、設定操作も確認しています。iPhone / Android実機、VoiceOver / TalkBack、実オフライン状態でのService Worker動作、長時間プレイは未検証です。

## データとプライバシー

各ゲームの自己ベスト、お気に入り、テーマ、サウンド設定は端末内に保存します。おみくじの1日1回制限は端末のローカル日付を使用します。サーバー認証がないため、端末時刻の変更までは防げません。


> GitHub Pages is built from the exact source ZIP reconstructed from `.source-parts/` and ZIP integrity is checked before deployment.
