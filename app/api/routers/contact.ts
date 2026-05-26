import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { contacts } from "@db/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { env } from "../lib/env";

export const contactRouter = createRouter({
  submit: publicQuery
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        subject: z.string().min(1),
        message: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(contacts).values(input);
      return { success: true, id: Number(result[0].insertId) };
    }),

  adminList: adminQuery
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
        isRead: z.boolean().optional(),
      })
    )
    .query(async ({ input }) => {
      if (env.isMockMode) {
        return {
          items: [
            {
              id: 1,
              name: "Ahmet Yılmaz",
              email: "ahmet@example.com",
              subject: "Sipariş Gecikmesi",
              message: "Merhaba, siparişim hala gelmedi, yardımcı olur musunuz?",
              isRead: false,
              createdAt: new Date().toISOString(),
            }
          ],
          total: 1,
          page: 1,
          totalPages: 1,
        };
      }

      const db = getDb();
      const offset = (input.page - 1) * input.limit;
      const conditions = [];
      if (input.isRead !== undefined)
        conditions.push(eq(contacts.isRead, input.isRead));

      const [items, countResult] = await Promise.all([
        db
          .select()
          .from(contacts)
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(contacts.createdAt))
          .limit(input.limit)
          .offset(offset),
        db
          .select({ count: sql<number>`count(*)` })
          .from(contacts)
          .where(conditions.length > 0 ? and(...conditions) : undefined),
      ]);

      return {
        items,
        total: countResult[0]?.count ?? 0,
        page: input.page,
        totalPages: Math.ceil((countResult[0]?.count ?? 0) / input.limit),
      };
    }),

  markRead: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(contacts)
        .set({ isRead: true })
        .where(eq(contacts.id, input.id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(contacts).where(eq(contacts.id, input.id));
      return { success: true };
    }),
});
