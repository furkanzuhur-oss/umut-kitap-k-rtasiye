import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "@contracts/constants";
import { auth3DS } from "./lib/iyzico";
import { getDb } from "./queries/connection";
import { orders } from "@db/schema";
import { eq } from "drizzle-orm";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));
app.get(Paths.oauthCallback, createOAuthCallbackHandler());

// ─── Iyzico 3DS Callback ──────────────────────────────────────
// Iyzico, 3D Secure doğrulaması sonrası bu endpoint'e POST atar.
app.post("/api/payment/3ds-callback", async (c) => {
  try {
    const form = await c.req.formData();
    const paymentId = form.get("paymentId") as string;
    const conversationData = form.get("conversationData") as string;
    const conversationId = form.get("conversationId") as string;
    const mdStatus = form.get("mdStatus") as string;

    // mdStatus !== "1" → 3DS başarısız
    if (mdStatus !== "1") {
      return c.html(redirectHtml(`/odeme?error=3ds_failed`));
    }

    // Iyzico'ya auth çağrısı yap
    const authResult = await auth3DS({ conversationId, paymentId, conversationData });

    const db = getDb();
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.iyzicoConversationId, conversationId))
      .limit(1);

    if (!order) {
      return c.html(redirectHtml(`/odeme?error=order_not_found`));
    }

    if (authResult.status === "success" && authResult.fraudStatus === 1) {
      // Ödeme başarılı
      await db
        .update(orders)
        .set({
          paymentStatus: "paid",
          status: "processing",
          iyzicoPaymentId: authResult.paymentId,
        })
        .where(eq(orders.id, order.id));

      return c.html(redirectHtml(`/siparis-onay?no=${order.orderNumber}`));
    } else {
      // Ödeme başarısız
      await db
        .update(orders)
        .set({ paymentStatus: "failed", status: "cancelled" })
        .where(eq(orders.id, order.id));

      return c.html(redirectHtml(`/odeme?error=payment_failed`));
    }
  } catch (err) {
    console.error("3DS callback error:", err);
    return c.html(redirectHtml(`/odeme?error=callback_error`));
  }
});

function redirectHtml(url: string) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<script>window.top ? window.top.location.href="${url}" : window.location.href="${url}";</script>
</head><body></body></html>`;
}

app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});
app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

// Vercel ortamında static dosyaları Vercel CDN halleder, burada atla
if (env.isProduction && !process.env.VERCEL) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
