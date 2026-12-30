import { sql } from "drizzle-orm";
import {
  boolean, check, customType, index, integer, jsonb, pgEnum, pgTable, serial, text,
  timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });
const at = (name: string) => timestamp(name, { withTimezone: true });
const created = () => at("created_at").notNull().defaultNow();

export const roleEnum = pgEnum("role", ["customer", "viewer", "admin"]);
export const productStatusEnum = pgEnum("product_status", ["draft", "active", "archived"]);
export const conditionEnum = pgEnum("condition", ["new", "used"]);
export const orderStatusEnum = pgEnum("order_status", ["pending", "confirmed", "shipped", "delivered", "cancelled"]);
export const payMethodEnum = pgEnum("pay_method", ["cod", "sslcommerz", "bkash", "nagad"]);
export const payStatusEnum = pgEnum("pay_status", ["unpaid", "paid", "failed", "refunded"]);
export const couponTypeEnum = pgEnum("coupon_type", ["percent", "fixed"]);
export const reviewStatusEnum = pgEnum("review_status", ["pending", "approved", "rejected"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("customer"),
  createdAt: created(),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: at("expires_at").notNull(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: at("reset_at").notNull(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameEn: text("name_en").notNull(),
  nameBn: text("name_bn").notNull(),
  art: text("art").notNull().default("accessory"),
  sort: integer("sort").notNull().default(0),
});

export type Spec = { en: string; bn: string; value: string };

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  brand: text("brand").notNull().default(""),
  categoryId: integer("category_id").notNull().references(() => categories.id, { onDelete: "restrict" }),
  summaryEn: text("summary_en").notNull().default(""),
  summaryBn: text("summary_bn").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionBn: text("description_bn").notNull().default(""),
  specs: jsonb("specs").$type<Spec[]>().notNull().default([]),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  status: productStatusEnum("status").notNull().default("draft"),
  condition: conditionEnum("condition").notNull().default("new"),
  featured: boolean("featured").notNull().default(false),
  createdAt: created(),
  updatedAt: at("updated_at").notNull().defaultNow(),
}, (t) => [index("products_category_idx").on(t.categoryId), index("products_status_idx").on(t.status)]);

export const variants = pgTable("variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  sku: text("sku").notNull().unique(),
  option: text("option").notNull().default(""),
  colorName: text("color_name").notNull().default(""),
  colorHex: text("color_hex").notNull().default("#8b8794"),
  price: integer("price").notNull(),
  compareAt: integer("compare_at"),
  stock: integer("stock").notNull().default(0),
  sort: integer("sort").notNull().default(0),
}, (t) => [
  index("variants_product_idx").on(t.productId),
  check("variants_stock_ok", sql`${t.stock} >= 0`),
  check("variants_price_ok", sql`${t.price} > 0`),
]);

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  type: couponTypeEnum("type").notNull(),
  value: integer("value").notNull(),
  minOrder: integer("min_order").notNull().default(0),
  maxDiscount: integer("max_discount"),
  usageLimit: integer("usage_limit"),
  used: integer("used").notNull().default(0),
  expiresAt: at("expires_at"),
  active: boolean("active").notNull().default(true),
  createdAt: created(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  number: text("number").notNull().unique(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address").notNull(),
  district: text("district").notNull(),
  note: text("note"),
  status: orderStatusEnum("status").notNull().default("pending"),
  payMethod: payMethodEnum("pay_method").notNull(),
  payStatus: payStatusEnum("pay_status").notNull().default("unpaid"),
  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").notNull().default(0),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull(),
  couponCode: text("coupon_code"),
  tranId: text("tran_id").notNull().unique(),
  valId: text("val_id"),
  // Typed by the customer after a bKash or Nagad Send Money; the shop checks it by hand.
  payer: text("payer"),
  trxId: text("trx_id"),
  createdAt: created(),
}, (t) => [index("orders_created_idx").on(t.createdAt), index("orders_user_idx").on(t.userId), index("orders_status_idx").on(t.status),
  // One transaction pays for one order. Rejected and abandoned claims do not block the real payer.
  uniqueIndex("orders_trx_once").on(t.payMethod, t.trxId).where(sql`${t.payStatus} in ('paid', 'refunded') or (${t.payStatus} = 'unpaid' and ${t.status} <> 'cancelled')`)]);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  variantId: integer("variant_id").references(() => variants.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  detail: text("detail").notNull().default(""),
  sku: text("sku").notNull(),
  price: integer("price").notNull(),
  qty: integer("qty").notNull(),
}, (t) => [index("order_items_order_idx").on(t.orderId), index("order_items_variant_idx").on(t.variantId)]);

export const orderEvents = pgTable("order_events", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  actor: text("actor").notNull().default("system"),
  createdAt: created(),
}, (t) => [index("order_events_order_idx").on(t.orderId)]);

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull(),
  titleBn: text("title_bn").notNull(),
  textEn: text("text_en").notNull().default(""),
  textBn: text("text_bn").notNull().default(""),
  href: text("href").notNull().default("/products"),
  image: text("image"),
  art: text("art").notNull().default("laptop"),
  sort: integer("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  body: text("body").notNull(),
  status: reviewStatusEnum("status").notNull().default("pending"),
  createdAt: created(),
}, (t) => [
  uniqueIndex("reviews_once").on(t.productId, t.userId),
  check("reviews_rating_ok", sql`${t.rating} between 1 and 5`),
]);

export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  createdAt: created(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});
