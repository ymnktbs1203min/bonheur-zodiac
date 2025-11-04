# Bonheur Zodiac - ファイル構成

## プロジェクト概要

星空背景を使用したLLM占いWebアプリケーション。Google OAuth認証、Stripe決済、複数パターン占い機能を搭載。

---

## ディレクトリ構成

```
bonheur-zodiac/
├── client/                          # フロントエンド（React + TypeScript）
│   ├── src/
│   │   ├── _core/
│   │   │   └── hooks/
│   │   │       └── useAuth.ts       # 認証フック（Manus OAuth連携）
│   │   ├── components/
│   │   │   ├── GlobalHeader.tsx     # グローバルナビゲーション（全ページ共通）
│   │   │   ├── DashboardLayout.tsx  # ダッシュボードレイアウト
│   │   │   ├── Map.tsx              # Google Maps統合
│   │   │   ├── AIChatBox.tsx        # AIチャットボックス
│   │   │   └── ui/                  # shadcn/UIコンポーネント集
│   │   ├── contexts/
│   │   │   └── ThemeContext.tsx     # テーマ管理（ダーク/ライト）
│   │   ├── hooks/
│   │   │   ├── useComposition.ts    # 日本語入力フック
│   │   │   ├── useMobile.tsx        # モバイル判定フック
│   │   │   └── usePersistFn.ts      # 永続化関数フック
│   │   ├── lib/
│   │   │   ├── trpc.ts              # tRPCクライアント設定
│   │   │   ├── sns-share.ts         # SNS共有ユーティリティ
│   │   │   └── utils.ts             # ユーティリティ関数
│   │   ├── pages/
│   │   │   ├── Intro.tsx            # ランディングページ（星空背景）
│   │   │   ├── LandingPage.tsx      # 料金表示・機能紹介ページ
│   │   │   ├── LoginPage.tsx        # ログインページ（Google OAuth）
│   │   │   ├── FortuneApp.tsx       # 占い入力画面
│   │   │   ├── FortuneResult.tsx    # 占い結果表示画面（SNS共有機能付き）
│   │   │   ├── FortuneHistory.tsx   # 占い履歴表示ページ
│   │   │   ├── PremiumDashboard.tsx # プレミアムユーザー専用ダッシュボード
│   │   │   ├── PaymentPage.tsx      # 決済ページ（クレジットカード・QRコード）
│   │   │   ├── Home.tsx             # ホームページシェル
│   │   │   ├── NotFound.tsx         # 404ページ
│   │   │   └── ComponentShowcase.tsx# UIコンポーネント展示ページ
│   │   ├── store/
│   │   │   ├── fortuneStore.ts      # 占い状態管理（Zustand）
│   │   │   └── userStateStore.ts    # ユーザー状態管理（認証・課金情報）
│   │   ├── App.tsx                  # ルーティング・レイアウト定義
│   │   ├── main.tsx                 # エントリーポイント
│   │   ├── const.ts                 # クライアント定数（APP_TITLE, getLoginUrl等）
│   │   └── index.css                # グローバルスタイル（Tailwind + カスタム）
│   ├── public/                      # 静的アセット
│   │   └── bg-stars.jpg             # 星空背景画像
│   └── index.html                   # HTMLテンプレート
│
├── server/                          # バックエンド（Express + tRPC）
│   ├── _core/
│   │   ├── index.ts                 # Expressサーバー初期化・ルート登録
│   │   ├── context.ts               # tRPCコンテキスト（ユーザー情報取得）
│   │   ├── trpc.ts                  # tRPC設定（publicProcedure, protectedProcedure）
│   │   ├── oauth.ts                 # Manus OAuth コールバック処理
│   │   ├── sdk.ts                   # Manus SDK初期化
│   │   ├── cookies.ts               # セッションクッキー管理
│   │   ├── env.ts                   # 環境変数定義
│   │   ├── llm.ts                   # LLM API呼び出し（Gemini統合）
│   │   ├── imageGeneration.ts       # 画像生成API
│   │   ├── voiceTranscription.ts    # 音声文字起こしAPI
│   │   ├── notification.ts          # オーナー通知API
│   │   ├── map.ts                   # Google Maps API
│   │   ├── dataApi.ts               # データAPI
│   │   ├── systemRouter.ts          # システムルーター
│   │   └── types/
│   │       ├── cookie.d.ts          # クッキー型定義
│   │       └── manusTypes.ts        # Manus型定義
│   ├── routers.ts                   # メインtRPCルーター（fortune, subscription等）
│   ├── auth-router.ts               # 認証ルーター（Google OAuth + Stripe連携）
│   ├── payment-router.ts            # 決済ルーター（クレジットカード・QRコード）
│   ├── db.ts                        # データベースクエリヘルパー
│   ├── fortune-generator.ts         # Gemini APIで占い結果生成
│   └── storage.ts                   # S3ファイルストレージ
│
├── drizzle/                         # データベーススキーマ・マイグレーション
│   ├── schema.ts                    # テーブル定義（users, fortunes, subscriptions等）
│   ├── relations.ts                 # テーブル間の関係定義
│   ├── meta/                        # マイグレーション履歴
│   └── drizzle.config.ts            # Drizzle設定
│
├── shared/                          # 共有コード（フロント・バック両方で使用）
│   ├── const.ts                     # 共有定数（COOKIE_NAME等）
│   ├── types.ts                     # 共有型定義
│   └── _core/
│       └── errors.ts                # エラー定義
│
├── package.json                     # 依存パッケージ定義
├── tsconfig.json                    # TypeScript設定
├── vite.config.ts                   # Viteビルド設定
├── vitest.config.ts                 # Vitest設定
├── components.json                  # shadcn/UI設定
├── drizzle.config.ts                # Drizzle ORM設定
├── todo.md                          # プロジェクトTODO
├── userGuide.md                     # ユーザーガイド
└── FILE_STRUCTURE.md                # このファイル
```

---

## 主要ファイルの役割

### フロントエンド

| ファイル | 役割 |
|---------|------|
| `App.tsx` | ルーティング定義、グローバルレイアウト |
| `GlobalHeader.tsx` | 全ページ共通ヘッダー（ホーム、占う、プレミアム、ログイン） |
| `Intro.tsx` | ランディングページ（星空背景） |
| `FortuneApp.tsx` | 占い入力画面（星座、色、天気、強さ選択） |
| `FortuneResult.tsx` | 占い結果表示（SNS共有機能付き） |
| `LoginPage.tsx` | Google OAuth ログイン |
| `PremiumDashboard.tsx` | プレミアムユーザー向けダッシュボード |
| `PaymentPage.tsx` | 決済ページ（Stripe・QRコード） |
| `userStateStore.ts` | ユーザー状態管理（認証・課金情報） |
| `fortuneStore.ts` | 占い状態管理 |
| `sns-share.ts` | X、Threads、Instagram、LINE共有ユーティリティ |

### バックエンド

| ファイル | 役割 |
|---------|------|
| `routers.ts` | メインtRPCルーター（fortune, subscription, fortunePattern） |
| `auth-router.ts` | Google認証・Stripe連携 |
| `payment-router.ts` | 決済管理（クレジットカード・QRコード） |
| `db.ts` | データベースクエリ（CRUD操作） |
| `fortune-generator.ts` | Gemini APIで占い結果生成 |
| `oauth.ts` | Manus OAuth コールバック |

### データベース

| テーブル | 役割 |
|---------|------|
| `users` | ユーザー情報（openId, name, email等） |
| `fortunes` | 占い結果（zodiac, color, weather, intensity, message） |
| `fortunePatterns` | 複数パターン占い（userId, dateKey, patternNumber） |
| `subscriptions` | サブスクリプション情報（plan, status, renewalDate） |
| `payments` | 決済履歴（stripePaymentIntentId, qrCodePaymentId等） |

---

## 主要な技術スタック

### フロントエンド
- **React 19** - UIフレームワーク
- **TypeScript** - 型安全性
- **Tailwind CSS 4** - スタイリング
- **shadcn/ui** - UIコンポーネント
- **Zustand** - 状態管理
- **tRPC** - 型安全なAPI通信
- **wouter** - ルーティング

### バックエンド
- **Express 4** - Webサーバー
- **tRPC 11** - RPC フレームワーク
- **Drizzle ORM** - データベースORM
- **MySQL/TiDB** - データベース

### 外部サービス
- **Google Gemini API** - 占い結果生成
- **Stripe** - クレジットカード決済
- **PayPay/LINE Pay** - QRコード決済
- **Manus OAuth** - 認証
- **Google Maps API** - 地図機能

---

## ページ遷移フロー

```
Intro (ランディング)
  ↓
  ├→ 「無料で占う」 → FortuneApp (占い入力)
  │                    ↓
  │                  FortuneResult (結果表示 + SNS共有)
  │                    ↓
  │                  FortuneHistory (履歴表示)
  │
  ├→ 「プレミアム」 → LandingPage (料金表示)
  │                   ↓
  │                 PaymentPage (決済)
  │
  └→ 「ログイン」 → LoginPage (Google OAuth)
                     ↓
                   PremiumDashboard (プレミアム機能)
```

---

## 開発ワークフロー

1. **スキーマ更新** → `drizzle/schema.ts` を編集
2. **マイグレーション** → `pnpm db:push`
3. **クエリ追加** → `server/db.ts` にヘルパー関数を追加
4. **API実装** → `server/routers.ts` にprocedureを追加
5. **UI実装** → `client/src/pages/` にコンポーネントを作成
6. **tRPC呼び出し** → `trpc.*.useQuery/useMutation` で呼び出し

---

## 環境変数

### 自動注入（Manus提供）
- `DATABASE_URL` - MySQL接続文字列
- `VITE_APP_ID` - OAuthアプリケーションID
- `VITE_OAUTH_PORTAL_URL` - OAuthポータルURL
- `VITE_APP_TITLE` - アプリケーション名
- `VITE_APP_LOGO` - ロゴURL
- `GEMINI_API_KEY` - Google Gemini API キー

### 手動設定
- `STRIPE_API_KEY` - Stripe API キー（決済機能用）
- `STRIPE_WEBHOOK_SECRET` - Stripe Webhook シークレット

---

## デプロイ

Management UIの「Publish」ボタンをクリックすると、Cloudflare Pagesへ自動デプロイされます。

---

## 今後の拡張予定

- [ ] Stripe統合完成（本番環境テスト）
- [ ] QRコード決済統合（PayPay/LINE Pay）
- [ ] Webhook処理実装
- [ ] 占い分析機能
- [ ] ユーザープロフィール機能
- [ ] 複数言語対応
