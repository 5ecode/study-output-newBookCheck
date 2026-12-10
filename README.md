# NewReleaseNote

## 概要

Vue 3 + TypeScriptを使用して開発した新刊チェックアプリです。

楽天ブックス書籍検索APIと連携し、キーワードによる書籍検索や新刊情報の取得、書籍リストの管理、発売予定日のカレンダー表示などの機能を実装しています。

## 主な機能

- キーワードによる書籍検索
- 楽天ブックス書籍検索APIとの連携
- 書籍情報の取得・管理
- 表示形式の切り替え
- FullCalendarによる発売予定日のカレンダー表示
- LocalStorageによるデータ保存

## 技術スタック

- Vue 3（Composition API）
- TypeScript
- Vite
- Tailwind CSS
- FullCalendar
- Pinia
- Axios
- LocalStorage
- 楽天ブックス書籍検索API

## 動作環境について

API連携に必要な設定ファイル（`proxy.php`、`.env.local`）は、セキュリティ上の理由からリポジトリには含めていません。

そのため、ローカル環境で書籍検索機能を利用するには、別途API連携の設定が必要です。
