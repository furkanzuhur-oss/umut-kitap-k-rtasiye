import { z } from "zod";
import { createRouter, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { orders, products, categories, users, orderItems } from "@db/schema";
import { eq, and, gte, desc, sql } from "drizzle-orm";
import { env } from "../lib/env";

export const analyticsRouter = createRouter({
  dashboard: adminQuery
    .input(
      z.object({
        period: z.enum(["today", "week", "month", "year"]).default("month"),
      })
    )
    .query(async ({ input }) => {
      if (env.isMockMode) {
        return {
          totalOrders: 142,
          totalRevenue: 24500,
          totalProducts: 48,
          totalUsers: 850,
          newUsers: 12,
          pendingOrders: 5,
        };
      }

      const db = getDb();
      const now = new Date();
      let fromDate = new Date();
      if (input.period === "today") fromDate.setHours(0, 0, 0, 0);
      if (input.period === "week") fromDate.setDate(now.getDate() - 7);
      if (input.period === "month") fromDate.setMonth(now.getMonth() - 1);
      if (input.period === "year") fromDate.setFullYear(now.getFullYear() - 1);

      const [
        totalOrders,
        totalRevenue,
        totalProducts,
        totalUsers,
        newUsers,
        pendingOrders,
      ] = await Promise.all([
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
          .from(products)
          .where(eq(products.isActive, true)),
        db.select({ count: sql<number>`count(*)` }).from(users),
        db
          .select({ count: sql<number>`count(*)` })
          .from(users)
          .where(gte(users.createdAt, fromDate)),
        db
          .select({ count: sql<number>`count(*)` })
          .from(orders)
          .where(eq(orders.status, "pending")),
      ]);

      return {
        totalOrders: totalOrders[0]?.count ?? 0,
        totalRevenue: totalRevenue[0]?.total ?? 0,
        totalProducts: totalProducts[0]?.count ?? 0,
        totalUsers: totalUsers[0]?.count ?? 0,
        newUsers: newUsers[0]?.count ?? 0,
        pendingOrders: pendingOrders[0]?.count ?? 0,
      };
    }),

  salesByCategory: adminQuery
    .input(
      z.object({
        period: z.enum(["week", "month", "year"]).default("month"),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const now = new Date();
      let fromDate = new Date();
      if (input.period === "week") fromDate.setDate(now.getDate() - 7);
      if (input.period === "month") fromDate.setMonth(now.getMonth() - 1);
      if (input.period === "year") fromDate.setFullYear(now.getFullYear() - 1);

      const result = await db
        .select({
          categoryId: products.categoryId,
          categoryName: categories.name,
          totalSold: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`,
          totalRevenue:
            sql<number>`coalesce(sum(${orderItems.totalPrice}), 0)`,
        })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .innerJoin(products, eq(orderItems.productId, products.id))
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(
          and(
            gte(orders.createdAt, fromDate),
            eq(orders.paymentStatus, "paid")
          )
        )
        .groupBy(products.categoryId, categories.name);

      return result;
    }),

  topProducts: adminQuery
    .input(
      z.object({
        period: z.enum(["week", "month", "year"]).default("month"),
        limit: z.number().min(1).max(20).default(10),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const now = new Date();
      let fromDate = new Date();
      if (input.period === "week") fromDate.setDate(now.getDate() - 7);
      if (input.period === "month") fromDate.setMonth(now.getMonth() - 1);
      if (input.period === "year") fromDate.setFullYear(now.getFullYear() - 1);

      const result = await db
        .select({
          productId: orderItems.productId,
          productName: orderItems.productName,
          totalSold: sql<number>`sum(${orderItems.quantity})`,
          totalRevenue: sql<number>`sum(${orderItems.totalPrice})`,
        })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .where(
          and(
            gte(orders.createdAt, fromDate),
            eq(orders.paymentStatus, "paid")
          )
        )
        .groupBy(orderItems.productId, orderItems.productName)
        .orderBy(desc(sql`sum(${orderItems.quantity})`))
        .limit(input.limit);

      return result;
    }),
});
