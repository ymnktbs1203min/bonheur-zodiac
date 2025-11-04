# Bonheur Zodiac - Cloudflareデプロイ用修正箇所

このドキュメントは、Cloudflareでデプロイする際に**必ず修正・確認が必要なファイル**を明確に示します。

---

## 🔴 必須修正ファイル（優先度：高）

### 1. `vite.config.ts` - Viteビルド設定

**現在の状態：** Manus開発環境用

**修正内容：**

```typescript
// 修正前
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
});

// 修正後（Cloudflare用）
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
});
```

**理由：** Cloudflareはビルド出力を `dist/` から読み込むため、明示的に設定が必要

---

### 2. `wrangler.toml` - Cloudflare Workers設定（新規作成）

**ファイル場所：** プロジェクトルート

**内容：**

```toml
name = "bonheur-zodiac"
main = "server/_core/index.ts"
compatibility_date = "2024-01-01"
compatibility_flags = ["nodejs_compat"]

# フロントエンド設定
[env.production]
routes = [
  { pattern = "zodiac.example.com/*", zone_name = "example.com" }
]
vars = { ENVIRONMENT = "production" }

# D1 データベース
[[d1_databases]]
binding = "DB"
database_name = "bonheur-zodiac-db"
database_id = "YOUR_D1_DATABASE_ID"

# R2 ストレージ
[[r2_buckets]]
binding = "R2_BUCKET"
bucket_name = "bonheur-zodiac-storage"

# KV キャッシュ（オプション）
[[kv_namespaces]]
binding = "CACHE"
id = "YOUR_KV_NAMESPACE_ID"
```

**理由：** Cloudflare Workers の設定を明示的に定義する必要がある

---

### 3. `server/_core/index.ts` - Expressサーバー初期化

**現在の状態：** Manus開発環境用ポート設定

**修正内容：**

```typescript
// 修正前
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}/`);
});

// 修正後（Cloudflare用）
// Cloudflareはポート設定が不要
export default {
  fetch: app.fetch.bind(app),
  scheduled: async (event: any) => {
    // スケジュール処理（オプション）
  }
};

// または、互換性のため
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}/`);
  });
}
```

**理由：** Cloudflareはサーバーレスアーキテクチャのため、ポートリッスンが不要

---

### 4. `server/_core/env.ts` - 環境変数定義

**現在の状態：** Manus環境変数のみ

**修正内容：** 以下の変数を追加

```typescript
// 修正前
export const ENV = {
  ownerOpenId: process.env.OWNER_OPEN_ID || '',
  ownerName: process.env.OWNER_NAME || '',
};

// 修正後（Cloudflare用）
export const ENV = {
  // Manus環境変数
  ownerOpenId: process.env.OWNER_OPEN_ID || '',
  ownerName: process.env.OWNER_NAME || '',
  
  // Cloudflare環境変数
  environment: process.env.ENVIRONMENT || 'production',
  
  // 決済関連
  stripeApiKey: process.env.STRIPE_API_KEY || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  
  // AI関連
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  
  // ストレージ関連
  r2AccessKeyId: process.env.R2_ACCESS_KEY_ID || '',
  r2SecretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  r2BucketName: process.env.R2_BUCKET_NAME || '',
  r2AccountId: process.env.R2_ACCOUNT_ID || '',
};
```

**理由：** Cloudflareの環境変数を型安全に参照する必要がある

---

### 5. `server/storage.ts` - S3ストレージ設定

**現在の状態：** Manus S3設定

**修正内容：** Cloudflare R2対応

```typescript
// 修正前
import { storagePut, storageGet } from '@/server/storage';

// 修正後（Cloudflare R2用）
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: "auto",
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
});

export async function storagePut(
  key: string,
  data: Buffer | Uint8Array | string,
  contentType?: string
) {
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME || 'bonheur-zodiac-storage',
    Key: key,
    Body: data,
    ContentType: contentType || 'application/octet-stream',
  });

  await s3Client.send(command);
  
  return {
    key,
    url: `https://${process.env.R2_BUCKET_NAME}.r2.cloudflarestorage.com/${key}`,
  };
}

export async function storageGet(key: string, expiresIn?: number) {
  const command = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME || 'bonheur-zodiac-storage',
    Key: key,
  });

  const url = await getSignedUrl(s3Client, command, {
    expiresIn: expiresIn || 3600,
  });

  return { key, url };
}
```

**理由：** Cloudflare R2はS3互換だが、エンドポイントが異なる

---

### 6. `server/_core/context.ts` - tRPCコンテキスト

**現在の状態：** Manus OAuth用

**修正内容：** Cloudflare環境対応

```typescript
// 修正前
import { getDb } from '../db';

export async function createContext(opts: CreateExpressContextOptions) {
  const db = await getDb();
  const user = opts.req.user || null;
  
  return { req: opts.req, res: opts.res, db, user };
}

// 修正後（Cloudflare用）
export async function createContext(opts: CreateExpressContextOptions) {
  // Cloudflareの場合、DBはバインディングから取得
  const db = (opts.req as any).env?.DB || await getDb();
  const user = opts.req.user || null;
  
  return { 
    req: opts.req, 
    res: opts.res, 
    db, 
    user,
    env: (opts.req as any).env, // Cloudflare環境変数
  };
}
```

**理由：** Cloudflareはバインディングで環境変数とリソースを提供する

---

## 🟡 確認・設定ファイル（優先度：中）

### 7. `package.json` - 依存パッケージ

**確認項目：**

```json
{
  "dependencies": {
    "express": "^4.x",
    "trpc": "^11.x",
    "drizzle-orm": "^0.x",
    "@aws-sdk/client-s3": "^3.x",  // 追加必須
    "@aws-sdk/s3-request-presigner": "^3.x"  // 追加必須
  },
  "devDependencies": {
    "wrangler": "^3.x"  // 追加必須
  }
}
```

**修正コマンド：**

```bash
pnpm add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner wrangler
```

---

### 8. `.env.production` - 本番環境変数（新規作成）

**ファイル場所：** プロジェクトルート

**内容：**

```
# Cloudflare環境
ENVIRONMENT=production

# Manus OAuth
VITE_APP_ID=<YOUR_MANUS_APP_ID>
VITE_OAUTH_PORTAL_URL=https://api.manus.im
VITE_APP_TITLE=ボヌールの占い
VITE_APP_LOGO=https://zodiac.example.com/logo.png

# データベース
DATABASE_URL=<YOUR_D1_CONNECTION_STRING>

# AI
GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>

# 決済
STRIPE_API_KEY=sk_live_<YOUR_STRIPE_KEY>
STRIPE_WEBHOOK_SECRET=whsec_<YOUR_WEBHOOK_SECRET>

# ストレージ
R2_ACCESS_KEY_ID=<YOUR_R2_ACCESS_KEY>
R2_SECRET_ACCESS_KEY=<YOUR_R2_SECRET_KEY>
R2_BUCKET_NAME=bonheur-zodiac-storage
R2_ACCOUNT_ID=<YOUR_CLOUDFLARE_ACCOUNT_ID>
```

---

### 9. `tsconfig.json` - TypeScript設定

**確認項目：**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowJs": true,
    "strict": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "esModuleInterop": true
  }
}
```

---

### 10. `drizzle.config.ts` - Drizzle ORM設定

**現在の状態：** Manus MySQL設定

**確認内容：**

```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './drizzle/schema.ts',
  out: './drizzle',
  driver: 'mysql2',
  dbCredentials: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bonheur_zodiac',
  },
});
```

**Cloudflareの場合：** D1は自動的にMySQLドライバーをサポートするため、変更不要

---

## 🟢 変更不要ファイル（優先度：低）

以下のファイルはCloudflareデプロイでも変更不要です：

- ✅ `client/src/**/*` - フロントエンド全体
- ✅ `server/routers.ts` - tRPCルーター
- ✅ `server/auth-router.ts` - 認証ルーター
- ✅ `server/payment-router.ts` - 決済ルーター
- ✅ `server/db.ts` - データベースクエリ
- ✅ `server/fortune-generator.ts` - 占い生成ロジック
- ✅ `drizzle/schema.ts` - データベーススキーマ
- ✅ `shared/**/*` - 共有コード

---

## 修正優先度チェックリスト

### Phase 1: 必須修正（デプロイ前に必ず実施）

- [ ] `vite.config.ts` を修正
- [ ] `wrangler.toml` を新規作成
- [ ] `server/_core/index.ts` を修正
- [ ] `server/_core/env.ts` を修正
- [ ] `server/storage.ts` をR2対応に修正
- [ ] `package.json` に依存パッケージを追加
- [ ] `.env.production` を新規作成

### Phase 2: 確認・設定（デプロイ前に確認）

- [ ] `server/_core/context.ts` がCloudflare対応か確認
- [ ] `tsconfig.json` が正しいか確認
- [ ] `drizzle.config.ts` が正しいか確認

### Phase 3: デプロイ実行

- [ ] `pnpm run build` で成功
- [ ] `wrangler deploy` でCloudflareにデプロイ
- [ ] 本番環境でテスト

---

## 修正ファイルの詳細比較

| ファイル | Manus環境 | Cloudflare環境 | 修正内容 |
|---------|---------|---------------|---------|
| `vite.config.ts` | 開発用設定 | ビルド最適化 | ✏️ 修正必須 |
| `wrangler.toml` | 不要 | 必須 | ➕ 新規作成 |
| `server/_core/index.ts` | ポートリッスン | サーバーレス | ✏️ 修正必須 |
| `server/_core/env.ts` | Manus変数のみ | Cloudflare変数追加 | ✏️ 修正必須 |
| `server/storage.ts` | Manus S3 | Cloudflare R2 | ✏️ 修正必須 |
| `server/_core/context.ts` | Manus OAuth | Cloudflareバインディング | ✏️ 修正推奨 |
| `package.json` | 基本パッケージ | AWS SDK追加 | ✏️ 修正必須 |
| `.env.production` | 不要 | 必須 | ➕ 新規作成 |
| `tsconfig.json` | 確認のみ | 確認のみ | ✅ 確認 |
| `drizzle.config.ts` | MySQL設定 | 変更不要 | ✅ 確認 |

---

## 修正後のビルド・デプロイ手順

```bash
# 1. 依存パッケージをインストール
pnpm install

# 2. ビルド実行
pnpm run build

# 3. Cloudflareにログイン
wrangler login

# 4. D1 データベース作成
wrangler d1 create bonheur-zodiac-db

# 5. マイグレーション実行
wrangler d1 execute bonheur-zodiac-db --file=./drizzle/schema.sql

# 6. R2 バケット作成（Cloudflareダッシュボード）
# → R2 → Create bucket → bonheur-zodiac-storage

# 7. Cloudflareにデプロイ
wrangler deploy

# 8. 本番環境テスト
# → https://bonheur-zodiac.pages.dev にアクセス
```

---

## トラブルシューティング

### エラー: "Cannot find module 'wrangler'"

```bash
# 解決
pnpm add -D wrangler
pnpm exec wrangler deploy
```

### エラー: "D1 database not found"

```bash
# 解決
wrangler d1 list
wrangler d1 info bonheur-zodiac-db
# wrangler.toml の database_id を確認
```

### エラー: "R2 bucket not accessible"

```bash
# 解決
# Cloudflareダッシュボード → R2 → API Tokens
# 新しいトークンを生成して環境変数を更新
```

---

## 次のステップ

1. ✅ このドキュメントの修正項目を確認
2. ⏳ 各ファイルを修正
3. ⏳ ローカルでビルド確認
4. ⏳ Cloudflareにデプロイ
5. ⏳ 本番環境テスト
