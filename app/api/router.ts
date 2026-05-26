import { authRouter } from "./auth-router";
import { createRouter, publicQuery } from "./middleware";
import { productRouter } from "./routers/product";
import { categoryRouter } from "./routers/category";
import { cartRouter } from "./routers/cart";
import { orderRouter } from "./routers/order";
import { reviewRouter } from "./routers/review";
import { contactRouter } from "./routers/contact";
import { analyticsRouter } from "./routers/analytics";
import { paymentRouter } from "./routers/payment";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  product: productRouter,
  category: categoryRouter,
  cart: cartRouter,
  order: orderRouter,
  review: reviewRouter,
  contact: contactRouter,
  analytics: analyticsRouter,
  payment: paymentRouter,
});

export type AppRouter = typeof appRouter;
