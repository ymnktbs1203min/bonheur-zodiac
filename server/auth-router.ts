import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";

/**
 * 認証ルーター
 * Google OAuth + Stripe連携を管理
 */
export const authRouter = router({
  /**
   * Google ID トークンを検証してユーザーを作成/更新
   * フロントエンドからGoogle Sign-Inで取得したIDトークンを送信
   */
  verifyGoogleToken: publicProcedure
    .input(
      z.object({
        idToken: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // TODO: Google API Client Libraryを使用してトークンを検証
        // import { OAuth2Client } from 'google-auth-library';
        // const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
        // const ticket = await client.verifyIdToken({
        //   idToken: input.idToken,
        //   audience: process.env.GOOGLE_CLIENT_ID,
        // });
        // const payload = ticket.getPayload();

        // 仮の検証（実装時にGoogle APIで検証）
        const payload = {
          sub: "mock-google-id",
          email: "user@example.com",
          name: "User Name",
          email_verified: true,
        };

        if (!payload || !payload.email_verified) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid Google token",
          });
        }

        const { upsertUser, getUserByOpenId } = await import("../server/db");

        // ユーザーを作成/更新
        await upsertUser({
          openId: payload.sub,
          email: payload.email,
          name: payload.name,
          loginMethod: "google",
          lastSignedIn: new Date(),
        });

        // ユーザー情報を取得
        const user = await getUserByOpenId(payload.sub);

        if (!user) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create user",
          });
        }

        // TODO: Stripe Customer を作成/取得
        // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
        // let customer = await stripe.customers.list({
        //   email: payload.email,
        //   limit: 1,
        // });
        // if (customer.data.length === 0) {
        //   customer = await stripe.customers.create({
        //     email: payload.email,
        //     name: payload.name,
        //     metadata: {
        //       userId: user.id.toString(),
        //       googleId: payload.sub,
        //     },
        //   });
        // }

        return {
          success: true,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            openId: user.openId,
          },
          // stripeCustomerId: customer.id,
        };
      } catch (error) {
        console.error("[Auth] Failed to verify Google token:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Google認証に失敗しました",
        });
      }
    }),

  /**
   * ユーザーのサブスクリプション状態を取得
   */
  getSubscriptionStatus: protectedProcedure.query(async ({ ctx }) => {
    try {
      const { getSubscription } = await import("../server/db");
      const subscription = await getSubscription(ctx.user.id);

      return {
        plan: subscription?.plan || "free",
        status: subscription?.status || "inactive",
        renewalDate: subscription?.renewalDate,
        stripeCustomerId: subscription?.stripeCustomerId,
      };
    } catch (error) {
      console.error("[Auth] Failed to get subscription status:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "サブスクリプション情報の取得に失敗しました",
      });
    }
  }),

  /**
   * Stripe Checkout セッションを作成
   * プレミアムプラン購入用
   */
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        priceId: z.string(),
        successUrl: z.string(),
        cancelUrl: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // TODO: Stripe Checkout セッションを作成
        // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
        // const { getSubscription } = await import("../server/db");
        // const subscription = await getSubscription(ctx.user.id);

        // const session = await stripe.checkout.sessions.create({
        //   customer: subscription?.stripeCustomerId,
        //   line_items: [
        //     {
        //       price: input.priceId,
        //       quantity: 1,
        //     },
        //   ],
        //   mode: 'subscription',
        //   success_url: input.successUrl,
        //   cancel_url: input.cancelUrl,
        //   metadata: {
        //     userId: ctx.user.id.toString(),
        //   },
        // });

        return {
          success: true,
          // sessionId: session.id,
          // sessionUrl: session.url,
        };
      } catch (error) {
        console.error("[Auth] Failed to create checkout session:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "チェックアウトセッションの作成に失敗しました",
        });
      }
    }),

  /**
   * Stripe Webhook イベントを処理
   * 決済完了・キャンセル時のサブスクリプション更新
   */
  handleStripeWebhook: publicProcedure
    .input(
      z.object({
        event: z.object({
          type: z.string(),
          data: z.object({
            object: z.any(),
          }),
        }),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const event = input.event;

        // TODO: Webhook署名を検証
        // const sig = req.headers['stripe-signature'];
        // const event = stripe.webhooks.constructEvent(
        //   req.body,
        //   sig,
        //   process.env.STRIPE_WEBHOOK_SECRET!
        // );

        const { upsertSubscription } = await import("../server/db");

        switch (event.type) {
          case "customer.subscription.updated":
          case "customer.subscription.created": {
            const subscription = event.data.object;
            await upsertSubscription({
              userId: parseInt(subscription.metadata.userId),
              plan: "premium",
              status: subscription.status === "active" ? "active" : "inactive",
              stripeCustomerId: subscription.customer,
              stripeSubscriptionId: subscription.id,
              renewalDate: new Date(subscription.current_period_end * 1000),
            });
            break;
          }
          case "customer.subscription.deleted": {
            const subscription = event.data.object;
            await upsertSubscription({
              userId: parseInt(subscription.metadata.userId),
              plan: "free",
              status: "canceled",
              stripeCustomerId: subscription.customer,
              stripeSubscriptionId: subscription.id,
              canceledAt: new Date(),
            });
            break;
          }
        }

        return { success: true };
      } catch (error) {
        console.error("[Auth] Failed to handle Stripe webhook:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Webhook処理に失敗しました",
        });
      }
    }),
});
