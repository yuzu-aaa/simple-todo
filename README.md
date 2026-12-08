# Tasks.

端末の中で使う、日本語のシンプルなToDoアプリです。React、TypeScript、Vite、CSS、IndexedDB、vite-plugin-pwaを使用しています。利用者のアカウント、バックエンド、有料APIは不要です。

## 起動とビルド

Node.js 24とpnpm 11を用意してください。

```sh
pnpm install
pnpm dev
```

開発サーバーが表示するURL（通常は `http://localhost:5173/`）を開きます。Windows PowerShellでスクリプト実行が制限されている場合は、`pnpm.cmd` を使用できます。

```sh
pnpm test       # 単体テスト
pnpm typecheck  # TypeScriptの型チェック
pnpm build      # 型チェックと本番ビルド
pnpm preview    # dist/ のプレビュー
```

PWAの動作確認には本番ビルドを使用します。プレビュー（通常は `http://localhost:4173/`）をオンラインで一度開き、Service Workerがページを制御してから、ネットワークをオフラインにして再読み込みします。タスクの追加や編集を行い、再度読み込んで保存内容を確認できます。スマートフォンからのPWA利用にはHTTPSの公開URLを使用してください。

## タスク管理

- 「追加」でタスクを作成し、行を選んで編集します。必須項目はタスク名だけです。初期値は一過性、優先順位は中、進行度は0%です。
- チェックを入れるかスライダーを100%にして保存すると完了します。チェックを外すと進行度は0%に戻ります。完了済みタスクは保存され続けます。
- 「すべて」「一過性」「毎日」には該当する完了済みタスクも表示されます。「完了済み」で完了したタスクに絞れます。作成日時順は古いものから表示します。選んだ絞り込みと並べ替えは、次に開いたときも適用されます。
- 毎日のタスクはローカル日付が変わると進行度と完了状態をリセットします。起動時、復帰時、アプリを開いたまま日付をまたいだときに確認します。最終完了日は保持します。
- 期限と残りの所要日数がそろうと、期限当日を含めて着手推奨日を計算します。たとえば期限が12月14日で残り5日なら、着手推奨日は12月10日です。優先順位と緊急度は個別に表示します。
- ライト・ダーク表示は端末の設定に従います。

## 保存とバックアップ

タスク、絞り込み、並べ替えをブラウザのIndexedDBに保存します。サイトデータの削除や公開URLのオリジン変更に備え、画面下部の「バックアップ」からJSONを書き出せます。「JSONから復元」でファイルを選ぶと、内容を検証した後で置き換えの確認が表示されます。確認後、タスクと表示設定をまとめて復元します。別の端末への移行にも同じファイルを使えます。

## ホーム画面への追加

- **iOS（Safari）** — 公開URLを開き、共有メニューの「ホーム画面に追加」を選びます。「ウェブアプリとして開く」が表示される場合はオンにして、「追加」をタップします。[Appleサポート](https://support.apple.com/ja-jp/guide/iphone/iphea86e5236/ios)
- **Android（Chrome）** — 公開URLを開き、メニューの「ホーム画面に追加」から「インストール」を選びます。[Chromeヘルプ](https://support.google.com/chrome/answer/9658361?hl=ja)
- **Windows（Edge / Chrome）** — アドレスバーまたはブラウザメニューに表示されるアプリのインストール操作を選びます。

初回のオンライン読み込みでアプリのファイルがキャッシュされると、オフラインでもアイコンから起動できます。新しいバージョンが準備できたら、画面に表示される「更新する」で切り替えます。

## 無料で公開する

Cloudflare Pagesの無料プランでは、`pnpm build` で作成した `dist/` をDirect Uploadで公開できます。ダッシュボードの「Workers & Pages」からPagesのDirect Uploadを選び、`dist/` をアップロードしてデプロイします。発行されたHTTPS URLを開いて動作を確認します。更新時は再ビルドし、同じプロジェクトにアップロードします。公開作業にはホスティングサービス側のアカウントが必要です。[Direct Uploadの手順](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [無料プランの上限](https://developers.cloudflare.com/pages/platform/limits/)

GitHub Pagesを利用する場合は、公開リポジトリのPages設定で「GitHub Actions」を選び、ビルドした `dist/` をPagesの成果物としてアップロードします。相対パスのため、リポジトリ名が付いたサブパスでも配信できます。[GitHub Pagesの設定](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## ファイル構成

| 場所 | 内容 |
| --- | --- |
| `src/components/` | タスク一覧、編集フォーム、表示設定 |
| `src/hooks/` | タスク操作、起動・復帰時の日付確認 |
| `src/storage/` | IndexedDB、JSON入出力 |
| `src/types/` と `src/utils/` | データ型、日付、緊急度、並べ替え・絞り込み |
| `src/styles/` | レスポンシブ表示、配色、セーフエリア |
| `public/icons/` と `vite.config.ts` | PWAアイコン、マニフェスト、Service Worker |
| `tests/` | 日付変更、緊急度、並べ替え、バックアップなどの単体テスト |
