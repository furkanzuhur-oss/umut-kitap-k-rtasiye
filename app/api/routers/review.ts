import { z } from "zod";
import { createRouter, publicQuery, authedQuery, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { reviews } from "@db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export const reviewRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        productId: z.number(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(50).default(10),
        sort: z.enum(["newest", "helpful"]).optional(),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const offset = (input.page - 1) * input.limit;
      let orderBy = [desc(reviews.createdAt)];
      if (input.sort === "helpful") orderBy = [desc(reviews.helpful)];

      const [items, avgResult] = await Promise.all([
        db
          .select()
          .from(reviews)
          .where(
            and(
              eq(reviews.productId, input.productId),
              eq(reviews.isApproved, true)
            )
          )
          .orderBy(...orderBy)
          .limit(input.limit)
          .offset(offset),
        db
          .select({ avg: sql<number>`coalesce(avg(rating), 0)` })
          .from(reviews)
          .where(
            and(
              eq(reviews.productId, input.productId),
              eq(reviews.isApproved, true)
            )
          ),
      ]);

      return {
        items,
        average: Math.round((avgResult[0]?.avg ?? 0) * 10) / 10,
      };
    }),

  create: authedQuery
    .input(
      z.object({
        productId: z.number(),
        rating: z.number().min(1).max(5),
        title: z.string().optional(),
        comment: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.insert(reviews).values({
        productId: input.productId,
        userId: ctx.user.id,
        userName: ctx.user.name ?? "Anonim",
        rating: input.rating,
        title: input.title ?? null,
        comment: input.comment,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  markHelpful: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db
        .select({ helpful: reviews.helpful })
        .from(reviews)
        .where(eq(reviews.id, input.id))
        .limit(1);
      if (existing.length === 0) return { helpful: 0 };
      const newHelpful = (existing[0].helpful ?? 0) + 1;
      await db
        .update(reviews)
        .set({ helpful: newHelpful })
        .where(eq(reviews.id, input.id));
      return { helpful: newHelpful };
    }),

  // ─── Admin ─────────────────────────────────────────────────
  adminList: adminQuery
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
        isApproved: z.boolean().optional(),
        productId: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const offset = (input.page - 1) * input.limit;
      const conditions = [];
      if (input.isApproved !== undefined)
        conditions.push(eq(reviews.isApproved, input.isApproved));
      if (input.productId)
        conditions.push(eq(reviews.productId, input.productId));

      const [items, countResult] = await Promise.all([
        db
          .select()
          .from(reviews)
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(reviews.createdAt))
          .limit(input.limit)
          .offset(offset),
        db
          .select({ count: sql<number>`count(*)` })
          .from(reviews)
          .where(conditions.length > 0 ? and(...conditions) : undefined),
      ]);

      return {
        items,
        total: countResult[0]?.count ?? 0,
        page: input.page,
        totalPages: Math.ceil((countResult[0]?.count ?? 0) / input.limit),
      };
    }),

  approve: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(reviews)
        .set({ isApproved: true })
        .where(eq(reviews.id, input.id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(reviews).where(eq(reviews.id, input.id));
      return { success: true };
    }),
});
