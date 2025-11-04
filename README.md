# MTG Collection App

Magic: The Gathering のカードを検索・管理できるスマホアプリです。ManaBoxアプリと同等の機能を持ちます。

## 機能

### 実装済み機能

1. **カード検索**
   - Scryfall APIを利用したカード検索
   - カード名・タイプ・色などで検索可能
   - 検索結果にカード画像・名前・マナコスト・タイプ・価格を表示
   - タップでカード詳細ページを開く

2. **カード詳細ページ**
   - カード画像・テキスト・フレーバー・ルールを表示
   - マナコスト、タイプ、セット情報、レアリティを表示
   - USD価格情報の表示
   - 両面カード対応
   - 「コレクションに追加」ボタン

3. **コレクション管理**
   - Firestoreにユーザーのカードデータを保存
   - 所有カード一覧を閲覧可能
   - カード数・状態（Near Mintなど）・価格を記録
   - 数量の増減機能
   - カード削除機能
   - コレクション統計（カード数、種類、総額）表示
   - プルトゥリフレッシュ対応

4. **ユーザー認証**
   - Firebase Authを使ったGoogleサインイン対応
   - ログイン状態の管理
   - ログアウト機能

5. **オフライン対応**
   - Firestoreのローカルキャッシュを有効化
   - 画像はAsyncStorageにキャッシュ

6. **デッキ構築機能**
   - デッキ作成機能
   - デッキ一覧表示
   - マナカーブのグラフ表示
   - デッキ削除機能

7. **UI**
   - シンプルで見やすいデザイン
   - ダークモード対応（自動・ライト・ダーク切り替え可能）
   - React Navigationで画面遷移を実装
   - ボトムタブナビゲーション

## 技術スタック

- **Framework**: Expo SDK ~54.0.22
- **Language**: TypeScript 5.9.2
- **Platform**: React Native 0.81.5
- **Navigation**: React Navigation (Native Stack & Bottom Tabs)
- **Backend**: Firebase (Auth, Firestore, Storage)
- **API**: Scryfall API
- **Storage**: AsyncStorage
- **Target**: iOS / Android / Web

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Firebase設定

1. Firebase Consoleでプロジェクトを作成
2. `.env.example`を`.env`にコピー
3. Firebase設定情報を`.env`に記入

```bash
cp .env.example .env
```

`.env`ファイルの内容:

```
FIREBASE_API_KEY=your_api_key_here
FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
```

### 3. Google認証の設定

`src/screens/LoginScreen.tsx`の`YOUR_WEB_CLIENT_ID`を実際のGoogle OAuth Client IDに置き換えてください。

### 4. アプリの起動

```bash
# 開発サーバーの起動
npm start

# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

## プロジェクト構造

```
MTGCollectionApp/
├── src/
│   ├── screens/          # 画面コンポーネント
│   │   ├── SearchScreen.tsx       # カード検索画面
│   │   ├── CardDetailScreen.tsx   # カード詳細画面
│   │   ├── CollectionScreen.tsx   # コレクション管理画面
│   │   ├── DecksScreen.tsx        # デッキ管理画面
│   │   └── LoginScreen.tsx        # ログイン画面
│   ├── services/         # ビジネスロジック
│   │   ├── scryfall.ts           # Scryfall API連携
│   │   ├── firebase.ts           # Firebase初期化
│   │   └── firestore.ts          # Firestore操作
│   ├── contexts/         # Reactコンテキスト
│   │   ├── AuthContext.tsx       # 認証状態管理
│   │   └── ThemeContext.tsx      # テーマ管理
│   ├── types/            # TypeScript型定義
│   │   ├── index.ts              # 共通型定義
│   │   └── env.d.ts              # 環境変数型定義
│   └── utils/            # ユーティリティ
│       └── imageCache.ts         # 画像キャッシュ
├── App.tsx               # ルートコンポーネント
├── babel.config.js       # Babel設定
├── .env.example          # 環境変数テンプレート
└── package.json          # 依存関係
```

## 主な型定義

### ScryfallCard
Scryfall APIから取得するカード情報

### CollectionCard
ユーザーのコレクション内のカード情報（数量、状態、価格など）

### Deck
デッキ情報（名前、説明、カードリスト）

### DeckCard
デッキ内のカード情報

## 使用方法

### カード検索
1. 「検索」タブを開く
2. カード名を入力して検索
3. 検索結果からカードをタップして詳細を表示

### コレクションに追加
1. カード詳細画面で「コレクションに追加」をタップ
2. 「コレクション」タブで確認可能
3. 数量の増減や削除が可能

### デッキ作成
1. 「デッキ」タブを開く
2. 「+ 新規デッキ」をタップ
3. デッキ名と説明を入力して作成

### ダークモード
- システム設定に自動で追従
- ThemeContextで手動切り替えも可能

## 今後の拡張予定

- デッキへのカード追加機能
- デッキ詳細画面
- カードのフィルタリング機能強化
- セット別表示
- 価格履歴グラフ
- カードのインポート/エクスポート
- バーコードスキャン機能

## ライセンス

MIT

## 注意事項

- Scryfall APIの利用規約を遵守してください
- Firebase無料プランの制限に注意してください
- `.env`ファイルは絶対にコミットしないでください
