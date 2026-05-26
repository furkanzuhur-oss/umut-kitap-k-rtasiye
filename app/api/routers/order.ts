import { z } from "zod";
import { createRouter, publicQuery, authedQuery, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { orders, orderItems, products, cartItems } from "@db/schema";
import { eq, and, desc, sql, like, gte, lte } from "drizzle-orm";


export const orderRouter = createRouter({
  create: publicQuery
    .input(
      z.object({
        items: z.array(
          z.object({
            productId: z.number(),
            quantity: z.number().min(1),
          })
        ),
        shippingAddress: z.object({
          fullName: z.string(),
          phone: z.string(),
          city: z.string(),
          district: z.string(),
          address: z.string(),
          postalCode: z.string().optional(),
        }),
        paymentMethod: z.enum([
          "credit_card",
          "bank_transfer",
          "cash_on_delivery",
        ]),
        promoCode: z.string().optional(),
        notes: z.string().optional(),
        guestEmail: z.string().optional(),
        guestPhone: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();

      const orderNumber = `UK-${new Date().getFullYear()}${String(
        Math.floor(Math.random() * 9000) + 1000
      )}`;

      let subtotal = 0;
      const orderItemsData = [];

      for (const item of input.items) {
        const product = await db
          .select()
          .from(products)
          .where(eq(products.id, item.productId))
          .limit(1);
        if (product.length === 0) throw new Error("Product not found");
        const unitPrice = Number(product[0].price);
        const totalPrice = unitPrice * item.quantity;
        subtotal += totalPrice;
        orderItemsData.push({
          productId: item.productId,
          productName: product[0].name,
          productImage: product[0].images
            ? JSON.parse(JSON.stringify(product[0].images))[0]
            : null,
          quantity: item.quantity,
          unitPrice: String(unitPrice),
          totalPrice: String(totalPrice),
        });
      }

      const shippingCost = subtotal > 500 ? 0 : 45;
      const discount = 0;
      const total = subtotal + shippingCost - discount;

      const result = await db.insert(orders).values({
        orderNumber,
        userId: ctx.user?.id ?? null,
        guestEmail: input.guestEmail ?? null,
        guestPhone: input.guestPhone ?? null,
        paymentMethod: input.paymentMethod,
        subtotal: String(subtotal),
        shippingCost: String(shippingCost),
        discount: String(discount),
        total: String(total),
        shippingAddress: input.shippingAddress,
        notes: input.notes ?? null,
      });

      const orderId = Number(result[0].insertId);

      for (const item of orderItemsData) {
        await db.insert(orderItems).values({
          orderId,
          ...item,
        });
      }

      // Clear cart after order
      if (ctx.user?.id) {
        await db.delete(cartItems).where(eq(cartItems.userId, ctx.user.id));
      }

      return { orderId, orderNumber, total };
    }),

  getMyOrders: authedQuery
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(50).default(10),
        status: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const offset = (input.page - 1) * input.limit;
      const conditions = [eq(orders.userId, ctx.user.id)];
      if (input.status)
        conditions.push(eq(orders.status, input.status as any));

      const [items, countResult] = await Promise.all([
        db
          .select()
          .from(orders)
          .where(and(...conditions))
          .orderBy(desc(orders.createdAt))
          .limit(input.limit)
          .offset(offset),
        db
          .select({ count: sql<number>`count(*)` })
          .from(orders)
          .where(and(...conditions)),
      ]);

      return {
        items,
        total: countResult[0]?.count ?? 0,
        page: input.page,
        totalPages: Math.ceil((countResult[0]?.count ?? 0) / input.limit),
      };
    }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.id))
        .limit(1);
      if (order.length === 0) return null;

      // Check ownership
      if (ctx.user && order[0].userId !== ctx.user.id) return null;

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, input.id));

      return { ...order[0], items };
    }),

  cancel: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db
        .update(orders)
        .set({ status: "cancelled" })
        .where(
          and(eq(orders.id, input.id), eq(orders.userId, ctx.user.id))
        );
      return { success: true };
    }),

  // ─── Admin ─────────────────────────────────────────────────
  adminList: adminQuery
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(15),
        status: z.string().optional(),
        paymentStatus: z.string().optional(),
        search: z.string().optional(),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const offset = (input.page - 1) * input.limit;
      const conditions = [];
      if (input.status) conditions.push(eq(orders.status, input.status as any));
      if (input.paymentStatus)
        conditions.push(eq(orders.paymentStatus, input.paymentStatus as any));
      if (input.search)
        conditions.push(
          like(orders.orderNumber, `%${input.search}%`)
        );
      if (input.dateFrom)
        conditions.push(gte(orders.createdAt, new Date(input.dateFrom)));
      if (input.dateTo)
        conditions.push(lte(orders.createdAt, new Date(input.dateTo)));

      const [items, countResult] = await Promise.all([
        db
          .select()
          .from(orders)
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(orders.createdAt))
          .limit(input.limit)
          .offset(offset),
        db
          .select({ count: sql<number>`count(*)` })
          .from(orders)
          .where(conditions.length > 0 ? and(...conditions) : undefined),
      ]);

      return {
        items,
        total: countResult[0]?.count ?? 0,
        page: input.page,
        totalPages: Math.ceil((countResult[0]?.count ?? 0) / input.limit),
      };
    }),

  updateStatus: adminQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum([
          "pending",
          "processing",
          "shipped",
          "delivered",
          "cancelled",
        ]),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(orders)
        .set({ status: input.status })
        .where(eq(orders.id, input.id));
      return { success: true };
    }),

  updatePayment: adminQuery
    .input(
      z.object({
        id: z.number(),
        paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(orders)
        .set({ paymentStatus: input.paymentStatus })
        .where(eq(orders.id, input.id));
      return { success: true };
    }),

  getStats: adminQuery
    .input(
      z.object({
        period: z.enum(["today", "week", "month", "year"]).default("month"),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const now = new Date();
      let fromDate = new Date();
      if (input.period === "today") fromDate.setHours(0, 0, 0, 0);
      if (input.period === "week") fromDate.setDate(now.getDate() - 7);
      if (input.period === "month") fromDate.setMonth(now.getMonth() - 1);
      if (input.period === "year") fromDate.setFullYear(now.getFullYear() - 1);

      const [totalOrders, totalRevenue, pendingOrders] = await Promise.all([
        db
          .select({ count: sql<number>`count(*)` })
          .from(orders)
          .where(gte(orders.createdAt, fromDate)),
        db
          .select({ total: sql<number>`coalesce(sum(total), 0)` })
          .from(orders)
          .where(
            and(
              gte(orders.createdAt, fromDate),
              eq(orders.paymentStatus, "paid")
            )
          ),
        db
          .select({ count: sql<number>`count(*)` })
          .from(orders)
          .where(eq(orders.status, "pending")),
      ]);

      return {
        totalOrders: totalOrders[0]?.count ?? 0,
        totalRevenue: totalRevenue[0]?.total ?? 0,
        pendingOrders: pendingOrders[0]?.count ?? 0,
      };
    }),
});
