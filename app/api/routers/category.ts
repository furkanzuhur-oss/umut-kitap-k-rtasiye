import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { categories, products } from "@db/schema";
import { eq, and, isNull, sql, asc } from "drizzle-orm";
import { env } from "../lib/env";
import { MOCK_CATEGORIES } from "../lib/mock-data";

export const categoryRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        parentId: z.number().optional(),
        includeInactive: z.boolean().optional(),
      })
    )
    .query(async ({ input }) => {
      if (env.isMockMode) {
        return MOCK_CATEGORIES.map(cat => ({
          ...cat,
          children: [],
          productCount: 5,
        }));
      }

      const db = getDb();
      const { parentId, includeInactive } = input;
      const conditions = [];
      if (!includeInactive) conditions.push(eq(categories.isActive, true));
      if (parentId !== undefined) {
        conditions.push(eq(categories.parentId, parentId));
      } else {
        conditions.push(isNull(categories.parentId));
      }

      const result = await db
        .select()
        .from(categories)
        .where(and(...conditions))
        .orderBy(asc(categories.sortOrder));

      const catsWithChildren = await Promise.all(
        result.map(async (cat) => {
          const children = await db
            .select()
            .from(categories)
            .where(
              and(
                eq(categories.parentId, cat.id),
                !includeInactive ? eq(categories.isActive, true) : undefined
              )
            )
            .orderBy(asc(categories.sortOrder));
          const productCount = await db
            .select({ count: sql<number>`count(*)` })
            .from(products)
            .where(
              and(eq(products.categoryId, cat.id), eq(products.isActive, true))
            );
          return {
            ...cat,
            children: children ?? [],
            productCount: productCount[0]?.count ?? 0,
          };
        })
      );

      return catsWithChildren;
    }),

  getBySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      if (env.isMockMode) {
        const cat = MOCK_CATEGORIES.find(c => c.slug === input.slug);
        return cat ? { ...cat, productCount: 5 } : null;
      }

      const db = getDb();
      const result = await db
        .select()
        .from(categories)
        .where(eq(categories.slug, input.slug))
        .limit(1);
      if (result.length === 0) return null;
      const cat = result[0];
      const productCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(products)
        .where(
          and(eq(products.categoryId, cat.id), eq(products.isActive, true))
        );
      return { ...cat, productCount: productCount[0]?.count ?? 0 };
    }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        image: z.string().optional(),
        parentId: z.number().optional(),
        sortOrder: z.number().default(0),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(categories).values(input);
      return { id: Number(result[0].insertId), ...input };
    }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        slug: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        parentId: z.number().optional(),
        sortOrder: z.number().optional(),
        isActive: z.boolean().optional(),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(categories).set(data).where(eq(categories.id, id));
      return { id, ...data };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(categories).where(eq(categories.id, input.id));
      return { success: true };
    }),
});
