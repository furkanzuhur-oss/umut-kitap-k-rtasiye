import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  int,
  decimal,
  json,
  bigint,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

// ─── Users (OAuth) ────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  phone: varchar("phone", { length: 20 }),
  password: varchar("password", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Categories ────────────────────────────────────────────────
export const categories = mysqlTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull().unique(),
    description: text("description"),
    image: varchar("image", { length: 500 }),
    parentId: bigint("parentId", { mode: "number", unsigned: true }),
    sortOrder: int("sortOrder").default(0),
    isActive: boolean("isActive").default(true),
    metaTitle: varchar("metaTitle", { length: 200 }),
    metaDescription: text("metaDescription"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("idx_category_slug").on(table.slug),
    index("idx_category_parent").on(table.parentId),
  ]
);

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

// ─── Products ──────────────────────────────────────────────────
export const products = mysqlTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    description: text("description"),
    shortDescription: varchar("shortDescription", { length: 500 }),
    categoryId: bigint("categoryId", { mode: "number", unsigned: true }).notNull(),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    originalPrice: decimal("originalPrice", { precision: 10, scale: 2 }),
    stock: int("stock").default(0),
    sku: varchar("sku", { length: 100 }),
    author: varchar("author", { length: 200 }),
    publisher: varchar("publisher", { length: 200 }),
    pageCount: int("pageCount"),
    language: varchar("language", { length: 50 }).default("Turkce"),
    weight: decimal("weight", { precision: 6, scale: 2 }),
    dimensions: varchar("dimensions", { length: 100 }),
    images: json("images"),
    rating: decimal("rating", { precision: 2, scale: 1 }).default("5.0"),
    reviewCount: int("reviewCount").default(0),
    isActive: boolean("isActive").default(true),
    isFeatured: boolean("isFeatured").default(false),
    isNew: boolean("isNew").default(false),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("idx_product_category").on(table.categoryId),
    index("idx_product_slug").on(table.slug),
    index("idx_product_featured").on(table.isActive, table.isFeatured),
    index("idx_product_created").on(table.createdAt),
  ]
);

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// ─── Orders ────────────────────────────────────────────────────
export const orders = mysqlTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: varchar("orderNumber", { length: 20 }).notNull().unique(),
    userId: bigint("userId", { mode: "number", unsigned: true }),
    guestEmail: varchar("guestEmail", { length: 255 }),
    guestPhone: varchar("guestPhone", { length: 20 }),
    status: mysqlEnum("status", [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ])
      .default("pending")
      .notNull(),
    paymentStatus: mysqlEnum("paymentStatus", [
      "pending",
      "paid",
      "failed",
      "refunded",
    ])
      .default("pending")
      .notNull(),
    paymentMethod: mysqlEnum("paymentMethod", [
      "credit_card",
      "bank_transfer",
      "cash_on_delivery",
    ]).notNull(),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    shippingCost: decimal("shippingCost", { precision: 10, scale: 2 }).default(
      "0"
    ),
    discount: decimal("discount", { precision: 10, scale: 2 }).default("0"),
    total: decimal("total", { precision: 10, scale: 2 }).notNull(),
    shippingAddress: json("shippingAddress").notNull(),
    notes: text("notes"),
    // Iyzico
    iyzicoConversationId: varchar("iyzicoConversationId", { length: 100 }),
    iyzicoPaymentId: varchar("iyzicoPaymentId", { length: 100 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_order_user").on(table.userId),
    index("idx_order_status").on(table.status),
    index("idx_order_number").on(table.orderNumber),
  ]
);

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

// ─── Order Items ───────────────────────────────────────────────
export const orderItems = mysqlTable(
  "orderItems",
  {
    id: serial("id").primaryKey(),
    orderId: bigint("orderId", { mode: "number", unsigned: true }).notNull(),
    productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
    productName: varchar("productName", { length: 255 }).notNull(),
    productImage: varchar("productImage", { length: 500 }),
    quantity: int("quantity").notNull(),
    unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
    totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  },
  (table) => [index("idx_orderItem_order").on(table.orderId)]
);

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

// ─── Cart Items ────────────────────────────────────────────────
export const cartItems = mysqlTable(
  "cartItems",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true }),
    sessionId: varchar("sessionId", { length: 100 }),
    productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
    quantity: int("quantity").default(1),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("idx_cart_user").on(table.userId),
    index("idx_cart_session").on(table.sessionId),
  ]
);

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

// ─── Reviews ───────────────────────────────────────────────────
export const reviews = mysqlTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
    userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
    userName: varchar("userName", { length: 255 }).notNull(),
    rating: int("rating").notNull(),
    title: varchar("title", { length: 200 }),
    comment: text("comment").notNull(),
    isApproved: boolean("isApproved").default(false),
    helpful: int("helpful").default(0),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("idx_review_product").on(table.productId),
    index("idx_review_approved").on(table.productId, table.isApproved),
  ]
);

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// ─── Addresses ─────────────────────────────────────────────────
export const addresses = mysqlTable(
  "addresses",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
    title: varchar("title", { length: 100 }).notNull(),
    fullName: varchar("fullName", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    city: varchar("city", { length: 100 }).notNull(),
    district: varchar("district", { length: 100 }).notNull(),
    address: text("address").notNull(),
    postalCode: varchar("postalCode", { length: 10 }),
    isDefault: boolean("isDefault").default(false),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [index("idx_address_user").on(table.userId)]
);

export type Address = typeof addresses.$inferSelect;
export type InsertAddress = typeof addresses.$inferInsert;

// ─── Wishlist ──────────────────────────────────────────────────
export const wishlist = mysqlTable(
  "wishlist",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
    productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("idx_wishlist_user_product").on(table.userId, table.productId),
  ]
);

export type Wishlist = typeof wishlist.$inferSelect;
export type InsertWishlist = typeof wishlist.$inferInsert;

// ─── Contacts ──────────────────────────────────────────────────
export const contacts = mysqlTable(
  "contacts",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    subject: varchar("subject", { length: 200 }).notNull(),
    message: text("message").notNull(),
    isRead: boolean("isRead").default(false),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [index("idx_contact_read").on(table.isRead)]
);

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = typeof contacts.$inferInsert;
