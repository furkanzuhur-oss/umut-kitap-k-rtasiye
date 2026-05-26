import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { products, categories } from "@db/schema";
import { eq, and, like, desc, asc, sql, gte, lte } from "drizzle-orm";
import { env } from "../lib/env";
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from "../lib/mock-data";

export const productRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        categoryId: z.number().optional(),
        search: z.string().optional(),
        sort: z
          .enum([
            "newest",
            "bestselling",
            "price_asc",
            "price_desc",
            "rating",
          ])
          .optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(50).default(12),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        author: z.string().optional(),
        publisher: z.string().optional(),
        isFeatured: z.boolean().optional(),
        isNew: z.boolean().optional(),
      })
    )
    .query(async ({ input }) => {
      if (env.isMockMode) {
        const { categoryId, search, isFeatured, isNew, page, limit, minPrice, maxPrice, sort } = input;
        let items = [...MOCK_PRODUCTS];
        if (categoryId) items = items.filter(p => p.categoryId === categoryId);
        if (search) items = items.filter(p =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          (p.author && p.author.toLowerCase().includes(search.toLowerCase()))
        );
        if (isFeatured !== undefined) items = items.filter(p => p.isFeatured === isFeatured);
        if (isNew !== undefined) items = items.filter(p => p.isNew === isNew);
        if (minPrice !== undefined) items = items.filter(p => Number(p.price) >= minPrice);
        if (maxPrice !== undefined) items = items.filter(p => Number(p.price) <= maxPrice);

        if (sort === "price_asc") items.sort((a, b) => Number(a.price) - Number(b.price));
        else if (sort === "price_desc") items.sort((a, b) => Number(b.price) - Number(a.price));
        else if (sort === "rating") items.sort((a, b) => Number(b.rating) - Number(a.rating));
        else if (sort === "bestselling") items.sort((a, b) => b.reviewCount - a.reviewCount);

        const total = items.length;
        const offset = (page - 1) * limit;
        return {
          items: items.slice(offset, offset + limit),
          total,
          page,
          totalPages: Math.ceil(total / limit),
        };
      }

      const db = getDb();
      const {
        categoryId,
        search,
        sort,
        page,
        limit,
        minPrice,
        maxPrice,
        author,
        publisher,
        isFeatured,
        isNew,
      } = input;
      const offset = (page - 1) * limit;

      const conditions = [eq(products.isActive, true)];
      if (categoryId) conditions.push(eq(products.categoryId, categoryId));
      if (search) conditions.push(like(products.name, `%${search}%`));
      if (minPrice) conditions.push(gte(products.price, minPrice.toString()));
      if (maxPrice) conditions.push(lte(products.price, maxPrice.toString()));
      if (author) conditions.push(like(products.author, `%${author}%`));
      if (publisher)
        conditions.push(like(products.publisher, `%${publisher}%`));
      if (isFeatured !== undefined)
        conditions.push(eq(products.isFeatured, isFeatured));
      if (isNew !== undefined) conditions.push(eq(products.isNew, isNew));

      let orderBy = [desc(products.createdAt)];
      if (sort === "price_asc") orderBy = [asc(products.price)];
      if (sort === "price_desc") orderBy = [desc(products.price)];
      if (sort === "rating") orderBy = [desc(products.rating)];
      if (sort === "bestselling") orderBy = [desc(products.reviewCount)];

      const [items, countResult] = await Promise.all([
        db
          .select({
            id: products.id,
            name: products.name,
            slug: products.slug,
            shortDescription: products.shortDescription,
            categoryId: products.categoryId,
            price: products.price,
            originalPrice: products.originalPrice,
            stock: products.stock,
            sku: products.sku,
            author: products.author,
            publisher: products.publisher,
            images: products.images,
            rating: products.rating,
            reviewCount: products.reviewCount,
            isNew: products.isNew,
            isFeatured: products.isFeatured,
            isActive: products.isActive,
            createdAt: products.createdAt,
          })
          .from(products)
          .where(and(...conditions))
          .orderBy(...orderBy)
          .limit(limit)
          .offset(offset),
        db
          .select({ count: sql<number>`count(*)` })
          .from(products)
          .where(and(...conditions)),
      ]);

      const total = countResult[0]?.count ?? 0;
      return {
        items,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      };
    }),

  getBySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      if (env.isMockMode) {
        const product = MOCK_PRODUCTS.find(p => p.slug === input.slug);
        if (!product) return null;
        const category = MOCK_CATEGORIES.find(c => c.id === product.categoryId);
        return { ...product, category: category ?? null };
      }

      const db = getDb();
      const result = await db
        .select({
          id: products.id,
          name: products.name,
          slug: products.slug,
          description: products.description,
          shortDescription: products.shortDescription,
          categoryId: products.categoryId,
          price: products.price,
          originalPrice: products.originalPrice,
          stock: products.stock,
          sku: products.sku,
          author: products.author,
          publisher: products.publisher,
          pageCount: products.pageCount,
          language: products.language,
          weight: products.weight,
          dimensions: products.dimensions,
          images: products.images,
          rating: products.rating,
          reviewCount: products.reviewCount,
          isNew: products.isNew,
          isFeatured: products.isFeatured,
          isActive: products.isActive,
          createdAt: products.createdAt,
        })
        .from(products)
        .where(and(eq(products.slug, input.slug), eq(products.isActive, true)))
        .limit(1);

      if (result.length === 0) return null;

      const product = result[0];
      const categoryResult = await db
        .select()
        .from(categories)
        .where(eq(categories.id, product.categoryId))
        .limit(1);

      return { ...product, category: categoryResult[0] ?? null };
    }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select()
        .from(products)
        .where(eq(products.id, input.id))
        .limit(1);
      return result[0] ?? null;
    }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        shortDescription: z.string().optional(),
        categoryId: z.number(),
        price: z.string(),
        originalPrice: z.string().optional(),
        stock: z.number().default(0),
        sku: z.string().optional(),
        author: z.string().optional(),
        publisher: z.string().optional(),
        pageCount: z.number().optional(),
        language: z.string().default("Turkce"),
        weight: z.string().optional(),
        dimensions: z.string().optional(),
        images: z.array(z.string()).optional(),
        isFeatured: z.boolean().default(false),
        isNew: z.boolean().default(false),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(products).values({
        ...input,
        images: input.images ? JSON.stringify(input.images) : null,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        slug: z.string().optional(),
        description: z.string().optional(),
        shortDescription: z.string().optional(),
        categoryId: z.number().optional(),
        price: z.string().optional(),
        originalPrice: z.string().optional(),
        stock: z.number().optional(),
        sku: z.string().optional(),
        author: z.string().optional(),
        publisher: z.string().optional(),
        pageCount: z.number().optional(),
        language: z.string().optional(),
        weight: z.string().optional(),
        dimensions: z.string().optional(),
        images: z.array(z.string()).optional(),
        isFeatured: z.boolean().optional(),
        isNew: z.boolean().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(products).set(data).where(eq(products.id, id));
      return { id, ...data };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(products).where(eq(products.id, input.id));
      return { success: true };
    }),

  toggleActive: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db
        .select({ isActive: products.isActive })
        .from(products)
        .where(eq(products.id, input.id))
        .limit(1);
      if (existing.length === 0) throw new Error("Product not found");
      const newActive = !existing[0].isActive;
      await db
        .update(products)
        .set({ isActive: newActive })
        .where(eq(products.id, input.id));
      return { id: input.id, isActive: newActive };
    }),
});
