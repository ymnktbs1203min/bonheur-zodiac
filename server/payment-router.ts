import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";

/**
 * 決済ルーター
 * クレジットカード決済とQRコード決済の処理を管理
 */
export const paymentRouter = router({
  /**
   * クレジットカード決済の初期化
   * Stripe Payment Intentを作成
   */
  initializeStripePayment: protectedProcedure
    .input(
      z.object({
        amount: z.number().min(250).max(100000),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { createPayment } = await import("../server/db");

        // 決済記録を作成（ステータス: pending）
        const payment = await createPayment({
          userId: ctx.user.id,
          paymentMethod: "credit_card",
          amount: input.amount,
          status: "pending",
          description: input.description || "Bonheur Zodiac Premium Plan",
        });

        // TODO: Stripe Payment Intent APIを呼び出し
        // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
        // const paymentIntent = await stripe.paymentIntents.create({
        //   amount: input.amount * 100, // Stripeは最小単位で計算
        //   currency: "jpy",
        //   metadata: {
        //     userId: ctx.user.id,
        //     paymentId: payment.insertId,
        //   },
        // });

        return {
          success: true,
          paymentId: payment,
          // clientSecret: paymentIntent.client_secret,
        };
      } catch (error) {
        console.error("[Payment] Failed to initialize Stripe payment:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "決済の初期化に失敗しました",
        });
      }
    }),

  /**
   * QRコード決済の初期化
   * PayPay/LINE Pay APIを呼び出し
   */
  initializeQrCodePayment: protectedProcedure
    .input(
      z.object({
        amount: z.number().min(250).max(100000),
        paymentProvider: z.enum(["paypay", "line_pay"]),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { createPayment } = await import("../server/db");

        // 決済記録を作成（ステータス: pending）
        const payment = await createPayment({
          userId: ctx.user.id,
          paymentMethod: "qr_code",
          amount: input.amount,
          status: "pending",
          description: input.description || "Bonheur Zodiac Premium Plan",
        });

        // TODO: PayPay/LINE Pay APIを呼び出し
        // if (input.paymentProvider === "paypay") {
        //   // PayPay APIを呼び出し
        //   const qrCode = await initializePayPayPayment(input.amount);
        // } else if (input.paymentProvider === "line_pay") {
        //   // LINE Pay APIを呼び出し
        //   const qrCode = await initializeLinePayPayment(input.amount);
        // }

        return {
          success: true,
          paymentId: payment,
          // qrCodeUrl: qrCode.url,
          // transactionId: qrCode.transactionId,
        };
      } catch (error) {
        console.error("[Payment] Failed to initialize QR code payment:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "決済の初期化に失敗しました",
        });
      }
    }),

  /**
   * 決済ステータスを確認
   */
  checkPaymentStatus: protectedProcedure
    .input(z.object({ paymentId: z.number() }))
    .query(async ({ input, ctx }) => {
      try {
        const { getPaymentHistory } = await import("../server/db");

        // ユーザーの決済履歴から該当の決済を取得
        const payments = await getPaymentHistory(ctx.user.id, 1);
        const payment = payments.find(p => p.id === input.paymentId);

        if (!payment) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "決済記録が見つかりません",
          });
        }

        return {
          id: payment.id,
          status: payment.status,
          amount: payment.amount,
          paymentMethod: payment.paymentMethod,
          createdAt: payment.createdAt,
        };
      } catch (error) {
        console.error("[Payment] Failed to check payment status:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "決済ステータスの確認に失敗しました",
        });
      }
    }),

  /**
   * 決済履歴を取得
   */
  getPaymentHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input, ctx }) => {
      try {
        const { getPaymentHistory } = await import("../server/db");
        return await getPaymentHistory(ctx.user.id, input.limit);
      } catch (error) {
        console.error("[Payment] Failed to get payment history:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "決済履歴の取得に失敗しました",
        });
      }
    }),

  /**
   * 決済をキャンセル
   */
  cancelPayment: protectedProcedure
    .input(z.object({ paymentId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const { getPaymentHistory, updatePaymentStatus } = await import("../server/db");

        // ユーザーの決済履歴から該当の決済を取得
        const payments = await getPaymentHistory(ctx.user.id, 100);
        const payment = payments.find(p => p.id === input.paymentId);

        if (!payment) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "決済記録が見つかりません",
          });
        }

        // ペンディング状態のみキャンセル可能
        if (payment.status !== "pending") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "ペンディング状態の決済のみキャンセル可能です",
          });
        }

        // ステータスを「failed」に更新
        await updatePaymentStatus(input.paymentId, "failed");

        return { success: true };
      } catch (error) {
        console.error("[Payment] Failed to cancel payment:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "決済のキャンセルに失敗しました",
        });
      }
    }),
});
