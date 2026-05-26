import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { orders, orderItems, products, cartItems } from "@db/schema";
import { eq } from "drizzle-orm";
import { initialize3DS } from "../lib/iyzico";
import { env } from "../lib/env";
import { nanoid } from "nanoid";

const cardSchema = z.object({
  cardHolderName: z.string().min(3),
  cardNumber: z.string().min(16).max(19),
  expireYear: z.string().length(4),
  expireMonth: z.string().min(1).max(2),
  cvc: z.string().min(3).max(4),
});

const shippingSchema = z.object({
  fullName: z.string().min(3),
  phone: z.string().min(10),
  city: z.string().min(2),
  district: z.string().min(2),
  address: z.string().min(10),
  postalCode: z.string().optional(),
  email: z.string().email(),
  identityNumber: z.string().default("74300864791"), // TC Kimlik (sandbox default)
});

export const paymentRouter = createRouter({
  /**
   * Ödeme başlat: sipariş oluştur (pending) → Iyzico'ya 3DS formu iste → HTML döndür
   */
  initialize: publicQuery
    .input(
      z.object({
        items: z.array(
          z.object({
            productId: z.number(),
            quantity: z.number().min(1),
          })
        ),
        shipping: shippingSchema,
        card: cardSchema,
        ip: z.string().default("127.0.0.1"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();

      // 1. Ürün fiyatlarını hesapla
      let subtotal = 0;
      const orderItemsData: any[] = [];

      for (const item of input.items) {
        const [product] = await db
          .select()
          .from(products)
          .where(eq(products.id, item.productId))
          .limit(1);
        if (!product) throw new Error(`Ürün bulunamadı: ${item.productId}`);
        const unitPrice = Number(product.price);
        const totalPrice = unitPrice * item.quantity;
        subtotal += totalPrice;
        orderItemsData.push({
          productId: item.productId,
          productName: product.name,
          productImage: product.images
            ? (product.images as string[])[0] ?? null
            : null,
          quantity: item.quantity,
          unitPrice: String(unitPrice),
          totalPrice: String(totalPrice),
          category: "Kitap & Kırtasiye",
        });
      }

      const shippingCost = subtotal > 500 ? 0 : 45;
      const total = subtotal + shippingCost;
      const conversationId = nanoid(12);
      const orderNumber = `UK-${new Date().getFullYear()}${String(
        Math.floor(Math.random() * 9000) + 1000
      )}`;

      // 2. Siparişi DB'ye kaydet (pending ödeme bekleniyor)
      const result = await db.insert(orders).values({
        orderNumber,
        userId: ctx.user?.id ?? null,
        guestEmail: ctx.user ? null : input.shipping.email,
        guestPhone: ctx.user ? null : input.shipping.phone,
        paymentMethod: "credit_card",
        subtotal: String(subtotal),
        shippingCost: String(shippingCost),
        discount: "0",
        total: String(total),
        shippingAddress: input.shipping,
        iyzicoConversationId: conversationId,
      });

      const orderId = Number(result[0].insertId);

      for (const item of orderItemsData) {
        await db.insert(orderItems).values({ orderId, ...item });
      }

      // 3. Iyzico 3DS başlat
      const nameParts = input.shipping.fullName.trim().split(" ");
      const firstName = nameParts[0] ?? "Müşteri";
      const lastName = nameParts.slice(1).join(" ") || firstName;

      const iyzicoRes = await initialize3DS({
        conversationId,
        price: total.toFixed(2),
        paidPrice: total.toFixed(2),
        basketId: orderNumber,
        callbackUrl: `${env.appPublicUrl}/api/payment/3ds-callback`,
        paymentCard: {
          cardHolderName: input.card.cardHolderName,
          cardNumber: input.card.cardNumber.replace(/\s/g, ""),
          expireYear: input.card.expireYear,
          expireMonth: input.card.expireMonth.padStart(2, "0"),
          cvc: input.card.cvc,
        },
        buyer: {
          id: String(ctx.user?.id ?? `guest-${orderId}`),
          name: firstName,
          surname: lastName,
          email: input.shipping.email,
          gsmNumber: input.shipping.phone.startsWith("+")
            ? input.shipping.phone
            : `+90${input.shipping.phone.replace(/^0/, "")}`,
          identityNumber: input.shipping.identityNumber,
          ip: input.ip,
          registrationAddress: input.shipping.address,
          city: input.shipping.city,
          country: "Turkey",
        },
        shippingAddress: {
          contactName: input.shipping.fullName,
          city: input.shipping.city,
          country: "Turkey",
          address: `${input.shipping.district} ${input.shipping.address}`,
        },
        billingAddress: {
          contactName: input.shipping.fullName,
          city: input.shipping.city,
          country: "Turkey",
          address: `${input.shipping.district} ${input.shipping.address}`,
        },
        basketItems: orderItemsData.map((item) => ({
          id: String(item.productId),
          name: item.productName,
          category1: item.category,
          itemType: "PHYSICAL" as const,
          price: item.totalPrice,
        })),
      });

      if (iyzicoRes.status !== "success") {
        // Sipariş oluşturuldu ama Iyzico başlatılamadı → sil
        await db.delete(orderItems).where(eq(orderItems.orderId, orderId));
        await db.delete(orders).where(eq(orders.id, orderId));
        throw new Error(
          iyzicoRes.errorMessage ?? "Ödeme başlatılamadı. Lütfen tekrar deneyin."
        );
      }

      // 4. Sepeti temizle (giriş yapmış kullanıcı için)
      if (ctx.user?.id) {
        await db.delete(cartItems).where(eq(cartItems.userId, ctx.user.id));
      }

      // threeDSHtmlContent base64 encoded, decode edip gönder
      const htmlContent = iyzicoRes.threeDSHtmlContent
        ? Buffer.from(iyzicoRes.threeDSHtmlContent, "base64").toString("utf-8")
        : null;

      return {
        orderId,
        orderNumber,
        conversationId,
        htmlContent,
      };
    }),
});
