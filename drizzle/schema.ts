import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * 占い結果テーブル
 * ユーザーの占い履歴を保存します
 */
export const fortunes = mysqlTable("fortunes", {
  id: int("id").autoincrement().primaryKey(),
  /** ユーザーID（オプション：匿名ユーザーの場合はNULL） */
  userId: int("userId"),
  /** 占いの日付キー（YYYY-MM-DD形式、5:00 JST基準） */
  dateKey: varchar("dateKey", { length: 10 }).notNull(),
  /** 星座 */
  zodiac: varchar("zodiac", { length: 50 }).notNull(),
  /** 色 */
  color: varchar("color", { length: 100 }).notNull(),
  /** 天気 */
  weather: varchar("weather", { length: 50 }).notNull(),
  /** 強さ（パーセンテージ） */
  intensity: varchar("intensity", { length: 10 }).notNull(),
  /** 占い結果のメッセージ */
  message: text("message").notNull(),
  /** シード値（決定論的な結果生成用） */
  seed: varchar("seed", { length: 256 }),
  /** 結果がロックされているか（5:00 JSTの確定結果） */
  locked: int("locked").default(0).notNull(),
  /** 作成日時 */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** 更新日時 */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Fortune = typeof fortunes.$inferSelect;
export type InsertFortune = typeof fortunes.$inferInsert;

/**
 * 匿名セッションテーブル
 * ユーザー認証なしでのアクセスを追跡
 */
export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  /** セッションID（ハッシュ化） */
  sessionId: varchar("sessionId", { length: 256 }).notNull().unique(),
  /** 最後のアクティビティ */
  lastActivity: timestamp("lastActivity").defaultNow().notNull(),
  /** 作成日時 */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

/**
 * サブスクリプション管理テーブル
 * ユーザーの課金情報を管理
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  /** ユーザーID */
  userId: int("userId").notNull(),
  /** Stripe顧客ID */
  stripeCustomerId: varchar("stripeCustomerId", { length: 256 }),
  /** StripeサブスクリプションID */
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 256 }),
  /** プラン種別（free, premium） */
  plan: mysqlEnum("plan", ["free", "premium"]).default("free").notNull(),
  /** ステータス（active, canceled, past_due） */
  status: mysqlEnum("status", ["active", "canceled", "past_due", "inactive"]).default("inactive").notNull(),
  /** 次回更新日 */
  renewalDate: timestamp("renewalDate"),
  /** キャンセル日 */
  canceledAt: timestamp("canceledAt"),
  /** 作成日時 */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** 更新日時 */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * 複数パターン占い履歴テーブル
 * 同じ日付での複数パターンの占い結果を保存
 */
export const fortunePatterns = mysqlTable("fortune_patterns", {
  id: int("id").autoincrement().primaryKey(),
  /** ユーザーID */
  userId: int("userId"),
  /** 占いの日付キー（YYYY-MM-DD形式） */
  dateKey: varchar("dateKey", { length: 10 }).notNull(),
  /** パターン番号（1-5） */
  patternNumber: int("patternNumber").notNull(),
  /** 星座 */
  zodiac: varchar("zodiac", { length: 50 }).notNull(),
  /** 色 */
  color: varchar("color", { length: 100 }).notNull(),
  /** 天気 */
  weather: varchar("weather", { length: 50 }).notNull(),
  /** 強さ */
  intensity: varchar("intensity", { length: 10 }).notNull(),
  /** 占い結果のメッセージ */
  message: text("message").notNull(),
  /** シード値 */
  seed: varchar("seed", { length: 256 }),
  /** ロック状態 */
  locked: int("locked").default(0).notNull(),
  /** 作成日時 */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FortunePattern = typeof fortunePatterns.$inferSelect;
export type InsertFortunePattern = typeof fortunePatterns.$inferInsert;

/**
 * 決済履歴テーブル
 * ユーザーの決済記録を管理
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  /** ユーザーID */
  userId: int("userId").notNull(),
  /** 決済方法（credit_card, qr_code） */
  paymentMethod: mysqlEnum("paymentMethod", ["credit_card", "qr_code"]).notNull(),
  /** 決済金額（円） */
  amount: int("amount").notNull(),
  /** 決済ステータス（pending, completed, failed, refunded） */
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  /** Stripe決済ID（クレジットカード決済用） */
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 256 }),
  /** QRコード決済ID（PayPay/LINE Pay用） */
  qrCodePaymentId: varchar("qrCodePaymentId", { length: 256 }),
  /** 決済説明 */
  description: text("description"),
  /** 作成日時 */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** 更新日時 */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;
