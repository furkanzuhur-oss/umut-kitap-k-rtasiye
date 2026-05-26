import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { cartItems, products } from "@db/schema";
import { eq, and } from "drizzle-orm";

export const cartRouter = createRouter({
  get: publicQuery.query(async ({ ctx }) => {
    const db = getDb();
    const userId = ctx.user?.id;
    if (!userId) return { items: [], subtotal: 0, itemCount: 0 };

    const items = await db
      .select({
        id: cartItems.id,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        createdAt: cartItems.createdAt,
        productName: products.name,
        productSlug: products.slug,
        productPrice: products.price,
        productImage: products.images,
        productStock: products.stock,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(and(eq(cartItems.userId, userId), eq(products.isActive, true)));

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.productPrice) * (item.quantity ?? 1),
      0
    );
    const itemCount = items.reduce(
      (sum, item) => sum + (item.quantity ?? 1),
      0
    );

    return { items, subtotal, itemCount };
  }),

  add: publicQuery
    .input(
      z.object({
        productId: z.number(),
        quantity: z.number().min(1).default(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user?.id;
      if (!userId) throw new Error("Login required to add to cart");

      const existing = await db
        .select()
        .from(cartItems)
        .where(
          and(
            eq(cartItems.userId, userId),
            eq(cartItems.productId, input.productId)
          )
        )
        .limit(1);

      if (existing.length > 0 && existing[0]) {
        const newQty = (existing[0].quantity ?? 1) + input.quantity;
        await db
          .update(cartItems)
          .set({ quantity: newQty })
          .where(eq(cartItems.id, existing[0].id));
        return { ...existing[0], quantity: newQty };
      }

      const result = await db.insert(cartItems).values({
        userId,
        productId: input.productId,
        quantity: input.quantity,
      });
      return {
        id: Number(result[0].insertId),
        productId: input.productId,
        quantity: input.quantity,
      };
    }),

  updateQuantity: publicQuery
    .input(
      z.object({
        itemId: z.number(),
        quantity: z.number().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user?.id;
      if (!userId) throw new Error("Login required");

      await db
        .update(cartItems)
        .set({ quantity: input.quantity })
        .where(
          and(eq(cartItems.id, input.itemId), eq(cartItems.userId, userId))
        );
      return { id: input.itemId, quantity: input.quantity };
    }),

  remove: publicQuery
    .input(z.object({ itemId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user?.id;
      if (!userId) throw new Error("Login required");

      await db
        .delete(cartItems)
        .where(
          and(eq(cartItems.id, input.itemId), eq(cartItems.userId, userId))
        );
      return { success: true };
    }),

  clear: publicQuery.mutation(async ({ ctx }) => {
    const db = getDb();
    const userId = ctx.user?.id;
    if (!userId) return { success: true };

    await db.delete(cartItems).where(eq(cartItems.userId, userId));
    return { success: true };
  }),
});
