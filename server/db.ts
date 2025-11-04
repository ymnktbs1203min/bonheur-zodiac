import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, fortunes, InsertFortune, subscriptions, InsertSubscription, fortunePatterns, InsertFortunePattern, payments, InsertPayment } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * 指定した日付とセッションIDの占い結果を取得
 */
export async function getFortuneByDateKey(dateKey: string, sessionId?: string) {
  const db = await getDb();
  if (!db) return undefined;

  // 上位ユーザーの占い結果を取得（ロックされているものを優先）
  const results = await db
    .select()
    .from(fortunes)
    .where(eq(fortunes.dateKey, dateKey))
    .orderBy(fortunes.locked)
    .limit(1);

  return results.length > 0 ? results[0] : undefined;
}

/**
 * 新しい占い結果を保存
 */
export async function createFortune(fortune: InsertFortune) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create fortune: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(fortunes).values(fortune);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create fortune:", error);
    throw error;
  }
}

/**
 * ユーザーの占い履歴を取得（最新順）
 */
export async function getFortuneHistory(userId?: number, limit: number = 30) {
  const db = await getDb();
  if (!db) return [];

  try {
    const results = await db
      .select()
      .from(fortunes)
      .where(userId !== undefined ? eq(fortunes.userId, userId) : undefined)
      .orderBy(desc(fortunes.dateKey))
      .limit(limit);

    return results;
  } catch (error) {
    console.error("[Database] Failed to get fortune history:", error);
    return [];
  }
}

/**
 * 指定した日付の占い結果をロック
 */
export async function lockFortune(fortuneId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(fortunes)
      .set({ locked: 1 })
      .where(eq(fortunes.id, fortuneId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to lock fortune:", error);
    return false;
  }
}

/**
 * ユーザーのサブスクリプション情報を取得
 */
export async function getSubscription(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get subscription:", error);
    return undefined;
  }
}

/**
 * サブスクリプション情報を作成または更新
 */
export async function upsertSubscription(subscription: InsertSubscription) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert subscription: database not available");
    return undefined;
  }

  try {
    const result = await db
      .insert(subscriptions)
      .values(subscription)
      .onDuplicateKeyUpdate({
        set: {
          plan: subscription.plan,
          status: subscription.status,
          renewalDate: subscription.renewalDate,
          canceledAt: subscription.canceledAt,
          updatedAt: new Date(),
        },
      });
    return result;
  } catch (error) {
    console.error("[Database] Failed to upsert subscription:", error);
    throw error;
  }
}

/**
 * 複数パターン占い結果を保存
 */
export async function createFortunePattern(pattern: InsertFortunePattern) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create fortune pattern: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(fortunePatterns).values(pattern);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create fortune pattern:", error);
    throw error;
  }
}

/**
 * 指定した日付のユーザーの複数パターン占い結果を取得
 */
export async function getFortunePatternsByDateKey(userId: number, dateKey: string) {
  const db = await getDb();
  if (!db) return [];

  try {
    const results = await db
      .select()
      .from(fortunePatterns)
      .where(and(eq(fortunePatterns.userId, userId), eq(fortunePatterns.dateKey, dateKey)))
      .orderBy(fortunePatterns.patternNumber);

    return results;
  } catch (error) {
    console.error("[Database] Failed to get fortune patterns:", error);
    return [];
  }
}

/**
 * ユーザーの複数パターン占い履歴を取得
 */
export async function getFortunePatternHistory(userId: number, limit: number = 30) {
  const db = await getDb();
  if (!db) return [];

  try {
    const results = await db
      .select()
      .from(fortunePatterns)
      .where(eq(fortunePatterns.userId, userId))
      .orderBy(desc(fortunePatterns.dateKey))
      .limit(limit);

    return results;
  } catch (error) {
    console.error("[Database] Failed to get fortune pattern history:", error);
    return [];
  }
}

/**
 * 指定した日付のパターン数をカウント
 */
export async function countFortunePatternsByDateKey(userId: number, dateKey: string) {
  const db = await getDb();
  if (!db) return 0;

  try {
    const results = await db
      .select()
      .from(fortunePatterns)
      .where(and(eq(fortunePatterns.userId, userId), eq(fortunePatterns.dateKey, dateKey)));

    return results.length;
  } catch (error) {
    console.error("[Database] Failed to count fortune patterns:", error);
    return 0;
  }
}


/**
 * 決済記録を作成
 */
export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create payment: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(payments).values(payment);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create payment:", error);
    throw error;
  }
}

/**
 * 決済ステータスを更新
 */
export async function updatePaymentStatus(paymentId: number, status: "pending" | "completed" | "failed" | "refunded") {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(payments)
      .set({ status, updatedAt: new Date() })
      .where(eq(payments.id, paymentId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update payment status:", error);
    return false;
  }
}

/**
 * ユーザーの決済履歴を取得
 */
export async function getPaymentHistory(userId: number, limit: number = 30) {
  const db = await getDb();
  if (!db) return [];

  try {
    const results = await db
      .select()
      .from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.createdAt))
      .limit(limit);

    return results;
  } catch (error) {
    console.error("[Database] Failed to get payment history:", error);
    return [];
  }
}

/**
 * Stripe決済IDから決済記録を取得
 */
export async function getPaymentByStripeId(stripePaymentIntentId: string) {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db
      .select()
      .from(payments)
      .where(eq(payments.stripePaymentIntentId, stripePaymentIntentId))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get payment by Stripe ID:", error);
    return undefined;
  }
}

/**
 * QRコード決済IDから決済記録を取得
 */
export async function getPaymentByQrCodeId(qrCodePaymentId: string) {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db
      .select()
      .from(payments)
      .where(eq(payments.qrCodePaymentId, qrCodePaymentId))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get payment by QR code ID:", error);
    return undefined;
  }
}


/**
 * 複数パターン占いを取得（日付キー指定）
 */
export async function getFortunePatterns(userId: number, dateKey: string) {
  return getFortunePatternsByDateKey(userId, dateKey);
}

/**
 * 複数パターン占いを削除
 */
export async function deleteFortunePattern(patternId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(fortunePatterns).where(eq(fortunePatterns.id, patternId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete fortune pattern:", error);
    return false;
  }
}

/**
 * 複数パターン占いを取得（ID指定）
 */
export async function getFortunePattern(patternId: number) {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db
      .select()
      .from(fortunePatterns)
      .where(eq(fortunePatterns.id, patternId))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get fortune pattern:", error);
    return undefined;
  }
}

/**
 * サブスクリプションを更新
 */
export async function updateSubscription(
  userId: number,
  updates: Partial<InsertSubscription>
) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(subscriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(subscriptions.userId, userId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update subscription:", error);
    return false;
  }
}


/**
 * 占いを取得（ID指定）
 */
export async function getFortune(fortuneId: number) {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db
      .select()
      .from(fortunes)
      .where(eq(fortunes.id, fortuneId))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get fortune:", error);
    return undefined;
  }
}

/**
 * 占いを削除
 */
export async function deleteFortune(fortuneId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(fortunes).where(eq(fortunes.id, fortuneId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete fortune:", error);
    return false;
  }
}
