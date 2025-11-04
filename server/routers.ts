import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { paymentRouter } from "./payment-router";
import { authRouter } from "./auth-router";

export const appRouter = router({
  system: systemRouter,
  payment: paymentRouter,
  auth: router({
    // Google認証
    verifyGoogleToken: authRouter._def.procedures.verifyGoogleToken as any,
    getSubscriptionStatus: authRouter._def.procedures.getSubscriptionStatus as any,
    createCheckoutSession: authRouter._def.procedures.createCheckoutSession as any,
    handleStripeWebhook: authRouter._def.procedures.handleStripeWebhook as any,
    // 既存の認証機能
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  fortune: router({
    getByDate: publicProcedure
      .input(z.object({ dateKey: z.string() }))
      .query(async ({ input }) => {
        const { getFortuneByDateKey } = await import("../server/db");
        return await getFortuneByDateKey(input.dateKey);
      }),

    generate: publicProcedure
      .input(
        z.object({
          dateKey: z.string(),
          zodiac: z.string(),
          color: z.string(),
          weather: z.string(),
          intensity: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const { generateFortuneWithGemini } = await import("./fortune-generator");
        const result = await generateFortuneWithGemini(
          input.zodiac,
          input.color,
          input.weather,
          input.intensity
        );

        const { createFortune } = await import("../server/db");
        const fortune = await createFortune({
          dateKey: input.dateKey,
          zodiac: input.zodiac,
          color: input.color,
          weather: input.weather,
          intensity: input.intensity,
          message: result,
        });

        return fortune;
      }),

    getHistory: publicProcedure
      .input(z.object({ userId: z.number().optional(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        const { getFortuneHistory } = await import("../server/db");
        return await getFortuneHistory(input.userId, input.limit);
      }),

    delete: protectedProcedure
      .input(z.object({ fortuneId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const { deleteFortune, getFortune } = await import("../server/db");
        const fortune = await getFortune(input.fortuneId);

        if (!fortune || fortune.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to delete this fortune",
          });
        }

        await deleteFortune(input.fortuneId);
        return { success: true };
      }),
  }),

  fortunePattern: router({
    getPatterns: protectedProcedure
      .input(z.object({ dateKey: z.string() }))
      .query(async ({ input, ctx }) => {
        const { getFortunePatterns } = await import("../server/db");
        return await getFortunePatterns(ctx.user.id, input.dateKey);
      }),

    createPattern: protectedProcedure
      .input(
        z.object({
          dateKey: z.string(),
          zodiac: z.string(),
          color: z.string(),
          weather: z.string(),
          intensity: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { getSubscription, getFortunePatterns } = await import("../server/db");
        const subscription = await getSubscription(ctx.user.id);

        // 無料版は1パターンのみ、プレミアムは5パターンまで
        const maxPatterns = subscription?.plan === "premium" ? 5 : 1;
        const patterns = await getFortunePatterns(ctx.user.id, input.dateKey);

        if (patterns.length >= maxPatterns) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: `You can create up to ${maxPatterns} patterns per day`,
          });
        }

        const { generateFortuneWithGemini } = await import("./fortune-generator");
        const result = await generateFortuneWithGemini(
          input.zodiac,
          input.color,
          input.weather,
          input.intensity
        );

        const { createFortunePattern, countFortunePatternsByDateKey } = await import("../server/db");
        const patternCount = await countFortunePatternsByDateKey(ctx.user.id, input.dateKey);
        return await createFortunePattern({
          userId: ctx.user.id,
          dateKey: input.dateKey,
          zodiac: input.zodiac,
          color: input.color,
          weather: input.weather,
          intensity: input.intensity,
          message: result,
          patternNumber: patternCount + 1,
        });
      }),

    deletePattern: protectedProcedure
      .input(z.object({ patternId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const { deleteFortunePattern, getFortunePattern } = await import("../server/db");
        const pattern = await getFortunePattern(input.patternId);

        if (!pattern || pattern.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to delete this pattern",
          });
        }

        await deleteFortunePattern(input.patternId);
        return { success: true };
      }),
  }),

  subscription: router({
    getStatus: protectedProcedure.query(async ({ ctx }) => {
      const { getSubscription } = await import("../server/db");
      const subscription = await getSubscription(ctx.user.id);

      return {
        plan: subscription?.plan || "free",
        status: subscription?.status || "inactive",
        renewalDate: subscription?.renewalDate,
        stripeCustomerId: subscription?.stripeCustomerId,
      };
    }),

    cancel: protectedProcedure.mutation(async ({ ctx }) => {
      // TODO: Stripe APIでサブスクリプションをキャンセル
      const { updateSubscription } = await import("../server/db");
      await updateSubscription(ctx.user.id, {
        plan: "free",
        status: "canceled",
        canceledAt: new Date(),
      });

      return { success: true };
    }),
  }),
});

export type AppRouter = typeof appRouter;
