# Bonheur Zodiac - Cloudflare デプロイガイド

このドキュメントは、Bonheur Zodiacアプリケーションを**Cloudflare Pages**と**Cloudflare Workers**を使用してデプロイするための完全ガイドです。

---

## 前提条件

- Cloudflareアカウント（無料プランでも可）

- GitHubアカウント

- プロジェクトリポジトリがGitHubにプッシュ済み

- 独自ドメイン（オプション）

---

## アーキテクチャ概要

```
┌─────────────────────────────────────────────────────────┐
│                    Cloudflare Pages                      │
│  (フロントエンド + バックエンド統合ホスティング)          │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────┐      ┌──────────────────┐         │
│  │  React App       │      │  Express Server  │         │
│  │  (client/)       │      │  (server/)       │         │
│  └──────────────────┘      └──────────────────┘         │
│                                                           │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Cloudflare D1 Database (MySQL互換)             │   │
│  │  - users, fortunes, subscriptions, payments     │   │
│  └──────────────────────────────────────────────────┘   │
│                                                           │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Cloudflare R2 (S3互換ストレージ)                │   │
│  │  - 占い画像、ユーザーアップロード                │   │
│  └──────────────────────────────────────────────────┘   │
│                                                           │
└─────────────────────────────────────────────────────────┘
         ↓
┌──────────────────────────────────────────────────────────┐
│  外部サービス統合                                         │
├──────────────────────────────────────────────────────────┤
│ • Google Gemini API (占い生成)                           │
│ • Stripe (クレジットカード決済)                          │
│ • PayPay/LINE Pay (QRコード決済)                        │
│ • Manus OAuth (認証)                                    │
│ • Google Maps API (地図機能)                            │
└──────────────────────────────────────────────────────────┘
```

---

## ステップ1: Cloudflareプロジェクト初期設定

### 1.1 Cloudflareダッシュボードにログイン

1. [Cloudflare Dashboard](https://dash.cloudflare.com) にアクセス

1. アカウントにログイン（なければ作成）

### 1.2 Pages プロジェクト作成

1. 左サイドバーで「Pages」を選択

1. 「Create a project」をクリック

1. 「Connect to Git」を選択

1. GitHubアカウントを認可

1. `bonheur-zodiac` リポジトリを選択

1. 「Begin setup」をクリック

### 1.3 ビルド設定

| 項目 | 値 |
| --- | --- |
| Framework preset | `None` |
| Build command | `pnpm run build` |
| Build output directory | `dist` |
| Root directory | `/` |

**環境変数を設定：**

```
VITE_APP_ID=<Manus OAuth App ID>
VITE_OAUTH_PORTAL_URL=https://api.manus.im
VITE_APP_TITLE=ボヌールの占い
VITE_APP_LOGO=https://your-domain.com/logo.png
DATABASE_URL=<D1データベース接続文字列>
GEMINI_API_KEY=<Google Gemini API Key>
STRIPE_API_KEY=<Stripe Secret Key>
STRIPE_WEBHOOK_SECRET=<Stripe Webhook Secret>
JWT_SECRET=<ランダムな長い文字列>
```

### 1.4 デプロイ

1. 「Save and Deploy」をクリック

1. デプロイが開始（3-5分待機）

1. デプロイ完了後、自動生成されたURLが表示

---

## ステップ2: Cloudflare D1 データベース設定

### 2.1 D1 データベース作成

```bash
# Cloudflare CLIをインストール
npm install -g wrangler

# Cloudflareにログイン
wrangler login

# D1データベース作成
wrangler d1 create bonheur-zodiac-db
```

### 2.2 スキーマ初期化

```bash
# マイグレーション実行
wrangler d1 execute bonheur-zodiac-db --file=./drizzle/schema.sql
```

### 2.3 wrangler.toml 設定

```
name = "bonheur-zodiac"
main = "server/_core/index.ts"
compatibility_date = "2024-01-01"

[env.production]
vars = { ENVIRONMENT = "production" }

[[d1_databases]]
binding = "DB"
database_name = "bonheur-zodiac-db"
database_id = "<D1 Database ID>"

[[r2_buckets]]
binding = "R2_BUCKET"
bucket_name = "bonheur-zodiac-storage"
```

---

## ステップ3: Cloudflare R2 ストレージ設定

### 3.1 R2 バケット作成

1. Cloudflareダッシュボード → R2

1. 「Create bucket」をクリック

1. バケット名: `bonheur-zodiac-storage`

1. 「Create bucket」をクリック

### 3.2 API トークン生成

1. R2 → Settings

1. 「Create API token」をクリック

1. 以下の権限を選択：
  - `s3:GetObject`
  - `s3:PutObject`
  - `s3:DeleteObject`

1. トークンをコピーして安全に保存

### 3.3 環境変数に追加

```
R2_ACCESS_KEY_ID=<API Token Access Key ID>
R2_SECRET_ACCESS_KEY=<API Token Secret Access Key>
R2_BUCKET_NAME=bonheur-zodiac-storage
R2_ACCOUNT_ID=<Cloudflare Account ID>
```

---

## ステップ4: 環境変数の完全設定

### 4.1 Cloudflare Pages 環境変数

Management UI → Settings → Secrets パネルで以下を設定：

**必須変数：**

```
# 認証
VITE_APP_ID=<Manus App ID>
VITE_OAUTH_PORTAL_URL=https://api.manus.im
JWT_SECRET=<生成: openssl rand -base64 32>

# アプリケーション
VITE_APP_TITLE=ボヌールの占い
VITE_APP_LOGO=https://your-domain.com/logo.png

# データベース
DATABASE_URL=mysql://<user>:<password>@<host>/<database>

# AI・API
GEMINI_API_KEY=<Google Gemini API Key>

# 決済
STRIPE_API_KEY=sk_live_<Stripe Secret Key>
STRIPE_WEBHOOK_SECRET=whsec_<Webhook Secret>

# ストレージ
R2_ACCESS_KEY_ID=<R2 API Token>
R2_SECRET_ACCESS_KEY=<R2 Secret>
R2_BUCKET_NAME=bonheur-zodiac-storage
R2_ACCOUNT_ID=<Cloudflare Account ID>
```

### 4.2 環境別設定

**開発環境（Development）:**

```
ENVIRONMENT=development
STRIPE_API_KEY=sk_test_<テストキー>
```

**本番環境（Production）:**

```
ENVIRONMENT=production
STRIPE_API_KEY=sk_live_<本番キー>
```

---

## ステップ5: 外部サービス統合

### 5.1 Google Gemini API

1. [Google Cloud Console](https://console.cloud.google.com) にアクセス

1. 新規プロジェクト作成

1. Gemini API を有効化

1. API キーを生成

1. 環境変数 `GEMINI_API_KEY` に設定

### 5.2 Stripe 決済統合

1. [Stripe Dashboard](https://dashboard.stripe.com) にアクセス

1. API キーを取得（テスト/本番）

1. Webhook エンドポイント設定：
  - URL: `https://your-domain.com/api/stripe/webhook`
  - イベント: `payment_intent.succeeded`, `payment_intent.failed`

1. Webhook シークレットを環境変数に設定

### 5.3 PayPay/LINE Pay 決済

1. PayPay Developer アカウント作成

1. LINE Pay Developer アカウント作成

1. API キーを取得

1. 環境変数に設定

---

## ステップ6: カスタムドメイン設定

### 6.1 ドメイン接続

1. Cloudflare Pages → Settings → Custom domains

1. 「Set up a custom domain」をクリック

1. ドメイン名を入力（例: `zodiac.example.com`）

1. DNS レコード設定に従う

### 6.2 SSL/TLS 証明書

Cloudflareが自動で発行・更新（無料）

---

## ステップ7: デプロイ確認チェックリスト

### ビルド・デプロイ

- [ ] `pnpm run build` が成功

- [ ] ビルド出力が `dist/` ディレクトリに生成

- [ ] Cloudflare Pages デプロイが成功

- [ ] 自動生成URLにアクセス可能

### フロントエンド

- [ ] ランディングページが表示

- [ ] 星空背景が正しく表示

- [ ] グローバルナビゲーション機能

- [ ] 「占う」ボタンが機能

- [ ] 「プレミアム」ページが表示

### バックエンド・API

- [ ] tRPC エンドポイント `/api/trpc` が応答

- [ ] 占い生成API が機能

- [ ] データベース接続確認

- [ ] ログイン機能が機能

### 認証・決済

- [ ] Google OAuth ログインが機能

- [ ] Stripe 決済フローが機能

- [ ] QRコード決済が機能

- [ ] Webhook 処理が機能

### パフォーマンス

- [ ] ページロード時間 < 3秒

- [ ] Lighthouse スコア > 80

- [ ] モバイル表示が正常

---

## トラブルシューティング

### デプロイが失敗する

**原因：** ビルドエラー

```bash
# ローカルでビルド確認
pnpm run build

# エラーログ確認
pnpm run build 2>&1 | tail -50
```

### データベース接続エラー

**原因：** DATABASE_URL が正しくない

```bash
# 接続文字列フォーマット確認
# mysql://user:password@host:port/database

# D1 接続文字列取得
wrangler d1 info bonheur-zodiac-db
```

### API が 404 エラー

**原因：** tRPC ルートが登録されていない

```bash
# server/_core/index.ts でルート確認
grep -n "registerTRPCRoutes\|app.use" server/_core/index.ts
```

### 環境変数が読み込まれない

**原因：** 環境変数名が異なる

```bash
# クライアント側は VITE_ プレフィックス必須
# サーバー側は通常の環境変数

# 確認
echo $VITE_APP_ID
echo $GEMINI_API_KEY
```

---

## 本番環境チェックリスト

### セキュリティ

- [ ] HTTPS が有効

- [ ] CORS 設定が正しい

- [ ] API キーが環境変数に隠蔽

- [ ] データベースパスワードが暗号化

- [ ] Stripe Webhook シークレットが安全

### パフォーマンス

- [ ] キャッシング設定が有効

- [ ] 画像最適化が実装

- [ ] CDN キャッシュ有効期限設定

- [ ] データベースインデックス設定

### 監視・ログ

- [ ] エラーログ収集設定

- [ ] パフォーマンス監視設定

- [ ] Stripe Webhook ログ確認

- [ ] データベースバックアップ設定

### 運用

- [ ] 自動デプロイ設定（GitHub連携）

- [ ] ロールバック手順確認

- [ ] 緊急連絡先設定

- [x] 定期メンテナンス計画

---

## デプロイ後の運用

### 定期タスク

| タスク | 頻度 | 内容 |
| --- | --- | --- |
| ログ確認 | 日次 | エラーログ・アクセスログ確認 |
| パフォーマンス監視 | 日次 | Lighthouse・応答時間確認 |
| セキュリティ更新 | 週次 | 依存パッケージ更新確認 |
| バックアップ確認 | 週次 | データベースバックアップ確認 |
| 決済ログ確認 | 日次 | Stripe・PayPay・LINE Pay ログ確認 |

### 緊急対応

**サイトがダウンした場合：**

1. Cloudflare ダッシュボード → Pages で状態確認

1. デプロイ履歴から前のバージョンにロールバック

1. GitHub Actions ログでエラー確認

1. 修正後、再デプロイ

**データベース接続エラー：**

1. D1 ダッシュボードで接続確認

1. 接続文字列が正しいか確認

1. ファイアウォール設定確認

---

## 料金見積もり

### Cloudflare（月額）

| サービス | 無料枠 | 有料プラン |
| --- | --- | --- |
| Pages | 無制限 | - |
| D1 Database | 5GB | $0.75/GB |
| R2 Storage | 10GB | $0.015/GB |
| Workers | 100,000リクエスト/日 | $0.50/100万リクエスト |

### 外部サービス（月額）

| サービス | 無料枠 | 有料 |
| --- | --- | --- |
| Google Gemini API | 無料 | 従量課金 |
| Stripe | 無料 | 2.9% + $0.30/取引 |
| PayPay | - | 2.5% |
| LINE Pay | - | 2.45% |

---

## 次のステップ

1. ✅ Cloudflare Pages デプロイ完了

1. ⏳ 本番環境テスト実施

1. ⏳ ドメイン接続

1. ⏳ SSL/TLS 証明書確認

1. ⏳ 監視・ログ設定

1. ⏳ 本番環境公開

---

## サポート・ドキュメント

- [Cloudflare Pages ドキュメント](https://developers.cloudflare.com/pages/)

- [Cloudflare D1 ドキュメント](https://developers.cloudflare.com/d1/)

- [Cloudflare R2 ドキュメント](https://developers.cloudflare.com/r2/)

- [Stripe ドキュメント](https://stripe.com/docs)

- [Google Gemini API ドキュメント](https://ai.google.dev/docs)