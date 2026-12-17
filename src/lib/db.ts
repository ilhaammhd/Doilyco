import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  Category,
  FulfillmentStatus,
  Order,
  OrderItem,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductVariant,
  Review,
} from "../types/index.ts";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "./seed-data.ts";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "doilyco.db");
const CATALOG_VERSION = "v5_native_inr_meesho_flipkart";

declare global {
  // eslint-disable-next-line no-var
  var __doilycoDb: DatabaseSync | undefined;
}

function hasColumn(db: DatabaseSync, table: string, col: string): boolean {
  const cols = db
    .prepare(`PRAGMA table_info(${table})`)
    .all() as Array<Record<string, unknown>>;
  return cols.some((c) => String(c.name) === col);
}

function ensureColumns(db: DatabaseSync) {
  if (!hasColumn(db, "categories", "image")) {
    db.exec(`ALTER TABLE categories ADD COLUMN image TEXT`);
  }
  if (!hasColumn(db, "products", "offers_json")) {
    db.exec(`ALTER TABLE products ADD COLUMN offers_json TEXT NOT NULL DEFAULT '[]'`);
  }
  if (!hasColumn(db, "product_variants", "negotiated_cents")) {
    db.exec(`ALTER TABLE product_variants ADD COLUMN negotiated_cents INTEGER`);
  }
}

function seedCatalogTables(db: DatabaseSync) {
  db.exec(`
    DELETE FROM reviews;
    DELETE FROM product_variants;
    DELETE FROM products;
    DELETE FROM categories;
  `);

  const insertCat = db.prepare(`
    INSERT INTO categories (id, name, slug, description, icon, image, accent_color, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const c of SEED_CATEGORIES) {
    insertCat.run(
      c.id,
      c.name,
      c.slug,
      c.description,
      c.icon,
      c.image,
      c.accentColor,
      c.sortOrder
    );
  }

  const insertProd = db.prepare(`
    INSERT INTO products (
      id, name, slug, subtitle, description, category_id, badge,
      images_json, specs_json, highlights_json, offers_json, rating, review_count,
      is_featured, is_bestseller, is_active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const insertVar = db.prepare(`
    INSERT INTO product_variants (
      id, product_id, sku, label, color_hex, price_cents, compare_at_cents, negotiated_cents, stock_qty
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertRev = db.prepare(`
    INSERT INTO reviews (
      id, product_id, author_name, rating, title, comment, verified, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const now = new Date().toISOString();
  for (const p of SEED_PRODUCTS) {
    insertProd.run(
      p.id,
      p.name,
      p.slug,
      p.subtitle,
      p.description,
      p.categoryId,
      p.badge,
      JSON.stringify(p.images),
      JSON.stringify(p.specs),
      JSON.stringify(p.highlights),
      JSON.stringify(p.offers),
      p.rating,
      p.reviewCount,
      p.isFeatured ? 1 : 0,
      p.isBestseller ? 1 : 0,
      now
    );

    for (const v of p.variants) {
      insertVar.run(
        v.id,
        p.id,
        v.sku,
        v.label,
        v.colorHex,
        v.priceCents,
        v.compareAtCents,
        v.negotiatedCents,
        v.stockQty
      );
    }

    for (const r of p.reviews) {
      insertRev.run(
        r.id,
        p.id,
        r.authorName,
        r.rating,
        r.title,
        r.comment,
        r.createdAt
      );
    }
  }
}

function ensureSchemaAndCatalog(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      image TEXT,
      accent_color TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      category_id TEXT NOT NULL REFERENCES categories(id),
      badge TEXT,
      images_json TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      offers_json TEXT NOT NULL DEFAULT '[]',
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      sku TEXT NOT NULL UNIQUE,
      label TEXT NOT NULL,
      color_hex TEXT,
      price_cents INTEGER NOT NULL,
      compare_at_cents INTEGER,
      negotiated_cents INTEGER,
      stock_qty INTEGER NOT NULL DEFAULT 25
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      comment TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      address_line1 TEXT NOT NULL,
      address_line2 TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      notes TEXT,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      fulfillment_status TEXT NOT NULL,
      subtotal_cents INTEGER NOT NULL,
      shipping_cents INTEGER NOT NULL,
      discount_cents INTEGER NOT NULL DEFAULT 0,
      total_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      variant_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      variant_label TEXT NOT NULL,
      image TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_cents INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_waitlist (
      id TEXT PRIMARY KEY,
      contact TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );
  `);

  ensureColumns(db);

  const verRow = db
    .prepare("SELECT value FROM app_meta WHERE key = 'catalog_version'")
    .get() as { value: string } | undefined;

  if (!verRow || verRow.value !== CATALOG_VERSION) {
    seedCatalogTables(db);
    db.prepare(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('catalog_version', ?)"
    ).run(CATALOG_VERSION);
  }
}

export function getDb(): DatabaseSync {
  if (!global.__doilycoDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    ensureSchemaAndCatalog(db);
    global.__doilycoDb = db;
  } else {
    ensureSchemaAndCatalog(global.__doilycoDb);
  }
  return global.__doilycoDb;
}

export function addDailyWaitlistContact(contact: string): void {
  const db = getDb();
  const clean = contact.trim();
  if (!clean) throw new Error("Please enter a phone number or email.");
  const id = `wl_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare(
    `INSERT OR IGNORE INTO daily_waitlist (id, contact, created_at) VALUES (?, ?, ?)`
  ).run(id, clean, new Date().toISOString());
}

export function getDailyWaitlist(): Array<{
  id: string;
  contact: string;
  createdAt: string;
}> {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM daily_waitlist ORDER BY created_at DESC`)
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    contact: String(r.contact),
    createdAt: String(r.created_at),
  }));
}

export function getStoreWhatsAppNumber(): string {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM app_meta WHERE key = 'whatsapp_number'")
    .get() as { value: string } | undefined;
  return (
    row?.value ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919876543210"
  );
}

export function setStoreWhatsAppNumber(phone: string): string {
  const db = getDb();
  const cleaned = phone.replace(/[^\d]/g, "");
  if (cleaned.length < 8) {
    throw new Error(
      "Please enter a valid WhatsApp number with country code (e.g. 919876543210)."
    );
  }
  db.prepare(
    "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('whatsapp_number', ?)"
  ).run(cleaned);
  return cleaned;
}

export function getCategories(): Category[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS product_count,
        (SELECT p2.images_json FROM products p2 WHERE p2.category_id = c.id AND p2.is_active = 1 ORDER BY p2.created_at DESC LIMIT 1) AS first_prod_images
      FROM categories c
      ORDER BY c.sort_order ASC, c.rowid ASC
    `
    )
    .all() as Array<Record<string, unknown>>;

  return rows.map((r) => {
    let fallbackImage: string | null = null;
    if (r.first_prod_images) {
      try {
        const parsed = JSON.parse(String(r.first_prod_images)) as string[];
        fallbackImage = parsed[0] ?? null;
      } catch {
        fallbackImage = null;
      }
    }

    return {
      id: String(r.id),
      name: String(r.name),
      slug: String(r.slug),
      description: String(r.description),
      icon: String(r.icon),
      image: r.image ? String(r.image) : fallbackImage || "/icon.svg",
      accentColor: String(r.accent_color),
      sortOrder: Number(r.sort_order),
      productCount: Number(r.product_count ?? 0),
    };
  });
}

export function getCategoryBySlug(slug: string): Category | null {
  const cats = getCategories();
  return cats.find((c) => c.slug === slug) ?? null;
}

export function createCategory(input: {
  name: string;
  description?: string;
  image?: string;
}): Category {
  const db = getDb();
  const cleanName = input.name.trim();
  if (!cleanName) {
    throw new Error("Category name is required.");
  }

  let slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  if (!slug) {
    slug = `category-${crypto.randomBytes(2).toString("hex")}`;
  }

  const existingSlug = db
    .prepare("SELECT id FROM categories WHERE slug = ?")
    .get(slug);
  if (existingSlug) {
    slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
  }

  const maxSortRow = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM categories")
    .get() as { max_sort: number };

  const id = `cat_${crypto.randomBytes(5).toString("hex")}`;
  const sortOrder = Number(maxSortRow.max_sort) + 1;
  const desc =
    input.description?.trim() ||
    `Curated ${cleanName} collection from doilyco home.`;
  const image =
    input.image?.trim() || `/api/art/${slug}?v=1`;

  db.prepare(
    `
    INSERT INTO categories (id, name, slug, description, icon, image, accent_color, sort_order)
    VALUES (?, ?, ?, ?, 'Utensils', ?, '#1D2A49', ?)
  `
  ).run(id, cleanName, slug, desc, image, sortOrder);

  return {
    id,
    name: cleanName,
    slug,
    description: desc,
    icon: "Utensils",
    image,
    accentColor: "#1D2A49",
    sortOrder,
    productCount: 0,
  };
}

export function deleteCategory(categoryId: string): void {
  const db = getDb();
  const countRow = db
    .prepare("SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?")
    .get(categoryId) as { cnt: number };
  if (Number(countRow.cnt) > 0) {
    throw new Error(
      `Cannot delete category while it still has ${countRow.cnt} product(s). Move or delete those products first.`
    );
  }
  db.prepare("DELETE FROM categories WHERE id = ?").run(categoryId);
}

function hydrateProducts(
  rows: Array<Record<string, unknown>>,
  includeReviews = false
): Product[] {
  if (rows.length === 0) return [];
  const db = getDb();
  const variantStmt = db.prepare(
    `SELECT * FROM product_variants WHERE product_id = ? ORDER BY rowid ASC`
  );
  const reviewStmt = db.prepare(
    `SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC`
  );

  return rows.map((r) => {
    const id = String(r.id);
    const vRows = variantStmt.all(id) as Array<Record<string, unknown>>;
    const variants: ProductVariant[] = vRows.map((v) => ({
      id: String(v.id),
      productId: String(v.product_id),
      sku: String(v.sku),
      label: String(v.label),
      colorHex: v.color_hex ? String(v.color_hex) : null,
      priceCents: Number(v.price_cents),
      compareAtCents:
        v.compare_at_cents !== null && v.compare_at_cents !== undefined
          ? Number(v.compare_at_cents)
          : null,
      negotiatedCents:
        v.negotiated_cents !== null && v.negotiated_cents !== undefined
          ? Number(v.negotiated_cents)
          : null,
      stockQty: Number(v.stock_qty),
    }));

    let reviews: Review[] | undefined;
    if (includeReviews) {
      const revRows = reviewStmt.all(id) as Array<Record<string, unknown>>;
      reviews = revRows.map((rev) => ({
        id: String(rev.id),
        productId: String(rev.product_id),
        authorName: String(rev.author_name),
        rating: Number(rev.rating),
        title: String(rev.title),
        comment: String(rev.comment),
        verified: Boolean(rev.verified),
        createdAt: String(rev.created_at),
      }));
    }

    return {
      id,
      name: String(r.name),
      slug: String(r.slug),
      subtitle: String(r.subtitle),
      description: String(r.description),
      categoryId: String(r.category_id),
      categoryName: r.category_name ? String(r.category_name) : undefined,
      categorySlug: r.category_slug ? String(r.category_slug) : undefined,
      badge: r.badge ? String(r.badge) : null,
      images: JSON.parse(String(r.images_json || "[]")),
      specs: JSON.parse(String(r.specs_json || "{}")),
      highlights: JSON.parse(String(r.highlights_json || "[]")),
      offers: JSON.parse(String(r.offers_json || "[]")),
      rating: Number(r.rating),
      reviewCount: Number(r.review_count),
      isFeatured: Boolean(r.is_featured),
      isBestseller: Boolean(r.is_bestseller),
      isActive: Boolean(r.is_active),
      variants,
      reviews,
      createdAt: String(r.created_at),
    };
  });
}

export interface ProductQueryOptions {
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
  bestsellerOnly?: boolean;
  includeInactive?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "rating";
}

export function getProducts(opts: ProductQueryOptions = {}): Product[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (!opts.includeInactive) {
    conditions.push("p.is_active = 1");
  }
  if (opts.categorySlug && opts.categorySlug !== "all") {
    conditions.push("c.slug = ?");
    params.push(opts.categorySlug);
  }
  if (opts.featuredOnly) {
    conditions.push("p.is_featured = 1");
  }
  if (opts.bestsellerOnly) {
    conditions.push("p.is_bestseller = 1");
  }
  if (opts.search && opts.search.trim()) {
    const q = `%${opts.search.trim().toLowerCase()}%`;
    conditions.push(
      "(LOWER(p.name) LIKE ? OR LOWER(p.subtitle) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(c.name) LIKE ?)"
    );
    params.push(q, q, q, q);
  }

  const whereSql =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const rows = db
    .prepare(
      `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${whereSql}
      ORDER BY p.created_at DESC, p.is_featured DESC
    `
    )
    .all(...params) as Array<Record<string, unknown>>;

  const products = hydrateProducts(rows, false);

  if (opts.sort === "price-asc") {
    products.sort(
      (a, b) =>
        (a.variants[0]?.priceCents ?? 0) - (b.variants[0]?.priceCents ?? 0)
    );
  } else if (opts.sort === "price-desc") {
    products.sort(
      (a, b) =>
        (b.variants[0]?.priceCents ?? 0) - (a.variants[0]?.priceCents ?? 0)
    );
  } else if (opts.sort === "rating") {
    products.sort((a, b) => b.rating - a.rating);
  }

  return products;
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ?
      LIMIT 1
    `
    )
    .all(slug) as Array<Record<string, unknown>>;

  const list = hydrateProducts(rows, true);
  return list[0] ?? null;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  discountCents?: number;
  items: Array<{
    variantId: string;
    quantity: number;
  }>;
}

export function createOrder(input: CreateOrderInput): Order {
  const db = getDb();
  if (!input.items || input.items.length === 0) {
    throw new Error("Your bag is empty.");
  }

  const resolvedItems: Array<{
    variantId: string;
    productId: string;
    productName: string;
    variantLabel: string;
    image: string;
    quantity: number;
    unitCents: number;
  }> = [];

  let subtotalCents = 0;

  for (const item of input.items) {
    const row = db
      .prepare(
        `
        SELECT v.*, p.name AS product_name, p.images_json
        FROM product_variants v
        JOIN products p ON p.id = v.product_id
        WHERE v.id = ?
      `
      )
      .get(item.variantId) as Record<string, unknown> | undefined;

    if (!row) {
      throw new Error(`Product option not found (${item.variantId}).`);
    }
    const qty = Math.max(1, Math.min(20, Number(item.quantity)));
    const images = JSON.parse(String(row.images_json || "[]")) as string[];
    const unitCents = Number(row.price_cents);
    subtotalCents += unitCents * qty;

    resolvedItems.push({
      variantId: String(row.id),
      productId: String(row.product_id),
      productName: String(row.product_name),
      variantLabel: String(row.label),
      image: images[0] || "/icon.svg",
      quantity: qty,
      unitCents,
    });
  }

  const shippingCents = input.paymentMethod === "COD" ? 3900 : 0;
  const discountCents = Math.min(
    subtotalCents,
    Math.max(0, Number(input.discountCents ?? 0))
  );
  const totalCents = Math.max(
    0,
    subtotalCents + shippingCents - discountCents
  );

  const orderId = `ord_${crypto.randomBytes(6).toString("hex")}`;
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  const orderNumber = `DLC-${randomDigits}`;
  const paymentStatus: PaymentStatus =
    input.paymentMethod === "ONLINE" ? "PAID" : "PENDING";
  const fulfillmentStatus: FulfillmentStatus = "PLACED";
  const createdAt = new Date().toISOString();

  db.exec("BEGIN TRANSACTION");
  try {
    db.prepare(
      `
      INSERT INTO orders (
        id, order_number, customer_name, customer_phone, customer_email,
        address_line1, address_line2, city, state, postal_code, notes,
        payment_method, payment_status, fulfillment_status,
        subtotal_cents, shipping_cents, discount_cents, total_cents, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    ).run(
      orderId,
      orderNumber,
      input.customerName.trim(),
      input.customerPhone.trim(),
      input.customerEmail?.trim() || null,
      input.addressLine1.trim(),
      input.addressLine2?.trim() || null,
      input.city.trim(),
      input.state.trim(),
      input.postalCode.trim(),
      input.notes?.trim() || null,
      input.paymentMethod,
      paymentStatus,
      fulfillmentStatus,
      subtotalCents,
      shippingCents,
      discountCents,
      totalCents,
      createdAt
    );

    const insertItem = db.prepare(
      `
      INSERT INTO order_items (
        id, order_id, variant_id, product_id, product_name, variant_label,
        image, quantity, unit_cents
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    );

    for (const ri of resolvedItems) {
      const itemId = `oi_${crypto.randomBytes(5).toString("hex")}`;
      insertItem.run(
        itemId,
        orderId,
        ri.variantId,
        ri.productId,
        ri.productName,
        ri.variantLabel,
        ri.image,
        ri.quantity,
        ri.unitCents
      );
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const created = getOrderByNumber(orderNumber);
  if (!created) {
    throw new Error("Order creation failed unexpectedly.");
  }
  return created;
}

function hydrateOrders(rows: Array<Record<string, unknown>>): Order[] {
  if (rows.length === 0) return [];
  const db = getDb();
  const itemStmt = db.prepare(
    `SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid ASC`
  );

  return rows.map((r) => {
    const id = String(r.id);
    const iRows = itemStmt.all(id) as Array<Record<string, unknown>>;
    const items: OrderItem[] = iRows.map((it) => ({
      id: String(it.id),
      orderId: String(it.order_id),
      variantId: String(it.variant_id),
      productId: String(it.product_id),
      productName: String(it.product_name),
      variantLabel: String(it.variant_label),
      image: String(it.image),
      quantity: Number(it.quantity),
      unitCents: Number(it.unit_cents),
    }));

    return {
      id,
      orderNumber: String(r.order_number),
      customerName: String(r.customer_name),
      customerPhone: String(r.customer_phone),
      customerEmail: r.customer_email ? String(r.customer_email) : null,
      addressLine1: String(r.address_line1),
      addressLine2: r.address_line2 ? String(r.address_line2) : null,
      city: String(r.city),
      state: String(r.state),
      postalCode: String(r.postal_code),
      notes: r.notes ? String(r.notes) : null,
      paymentMethod: String(r.payment_method) as PaymentMethod,
      paymentStatus: String(r.payment_status) as PaymentStatus,
      fulfillmentStatus: String(r.fulfillment_status) as FulfillmentStatus,
      subtotalCents: Number(r.subtotal_cents),
      shippingCents: Number(r.shipping_cents),
      discountCents: Number(r.discount_cents),
      totalCents: Number(r.total_cents),
      items,
      createdAt: String(r.created_at),
    };
  });
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?) LIMIT 1`
    )
    .all(orderNumber.trim()) as Array<Record<string, unknown>>;
  return hydrateOrders(rows)[0] ?? null;
}

export function getOrdersByPhone(phone: string): Order[] {
  const db = getDb();
  const cleaned = phone.replace(/\D/g, "");
  if (!cleaned) return [];
  const rows = db
    .prepare(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`)
    .all() as Array<Record<string, unknown>>;
  const filtered = rows.filter((r) =>
    String(r.customer_phone).replace(/\D/g, "").includes(cleaned)
  );
  return hydrateOrders(filtered);
}

export function getAllOrders(): Order[] {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM orders ORDER BY created_at DESC`)
    .all() as Array<Record<string, unknown>>;
  return hydrateOrders(rows);
}

export function updateOrderStatus(
  orderNumber: string,
  updates: {
    fulfillmentStatus?: FulfillmentStatus;
    paymentStatus?: PaymentStatus;
  }
): Order | null {
  const db = getDb();
  const existing = getOrderByNumber(orderNumber);
  if (!existing) return null;

  const nextFulfillment =
    updates.fulfillmentStatus ?? existing.fulfillmentStatus;
  const nextPayment = updates.paymentStatus ?? existing.paymentStatus;

  db.prepare(
    `UPDATE orders SET fulfillment_status = ?, payment_status = ? WHERE order_number = ?`
  ).run(nextFulfillment, nextPayment, existing.orderNumber);

  return getOrderByNumber(existing.orderNumber);
}

export interface CreateVariantInput {
  label: string;
  colorHex?: string;
  priceCents: number;
  compareAtCents?: number | null;
  negotiatedCents?: number | null;
  stockQty: number;
}

export interface CreateProductInput {
  name: string;
  subtitle: string;
  description: string;
  categoryId: string;
  badge?: string;
  images?: string[];
  imageUrl?: string;
  priceCents: number;
  compareAtCents?: number | null;
  negotiatedCents?: number | null;
  variantLabel?: string;
  colorHex?: string;
  stockQty?: number;
  variants?: CreateVariantInput[];
  highlights?: string[];
  offers?: string[];
  specs?: Record<string, string>;
  isFeatured?: boolean;
  isBestseller?: boolean;
}

export function createProduct(input: CreateProductInput): Product {
  const db = getDb();
  const baseSlug =
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "product";
  const suffix = crypto.randomBytes(2).toString("hex");
  const slug = `${baseSlug}-${suffix}`;
  const prodId = `prod_${crypto.randomBytes(5).toString("hex")}`;
  const createdAt = new Date().toISOString();

  const cleanedImages = (input.images ?? [])
    .map((u) => u.trim())
    .filter(Boolean);
  if (cleanedImages.length === 0 && input.imageUrl?.trim()) {
    cleanedImages.push(input.imageUrl.trim());
  }
  const finalImages =
    cleanedImages.length > 0
      ? cleanedImages
      : [
          `/api/art/${slug}?v=1`,
          `/api/art/${slug}?v=2`,
          `/api/art/${slug}?v=3`,
          `/api/art/${slug}?v=4`,
        ];

  const cleanHighlights = (input.highlights ?? [])
    .map((h) => h.trim())
    .filter(Boolean);
  const cleanOffers = (input.offers ?? [])
    .map((o) => o.trim())
    .filter(Boolean);

  const cleanSpecs: Record<string, string> = {};
  if (input.specs) {
    for (const [k, val] of Object.entries(input.specs)) {
      if (k.trim() && String(val).trim()) {
        cleanSpecs[k.trim()] = String(val).trim();
      }
    }
  }
  if (Object.keys(cleanSpecs).length === 0) {
    cleanSpecs["Brand"] = "doilyco home";
    cleanSpecs["Delivery"] = "Free Doorstep Delivery";
  }

  const variantsToCreate: CreateVariantInput[] =
    input.variants && input.variants.length > 0
      ? input.variants
      : [
          {
            label: input.variantLabel?.trim() || "Standard",
            colorHex: input.colorHex || "#1D2A49",
            priceCents: Math.max(100, Math.round(input.priceCents)),
            compareAtCents: input.compareAtCents
              ? Math.round(input.compareAtCents)
              : null,
            negotiatedCents: input.negotiatedCents
              ? Math.round(input.negotiatedCents)
              : null,
            stockQty: Math.max(0, Math.round(input.stockQty ?? 25)),
          },
        ];

  db.exec("BEGIN TRANSACTION");
  try {
    db.prepare(
      `
      INSERT INTO products (
        id, name, slug, subtitle, description, category_id, badge,
        images_json, specs_json, highlights_json, offers_json, rating, review_count,
        is_featured, is_bestseller, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 1, ?, ?, 1, ?)
    `
    ).run(
      prodId,
      input.name.trim(),
      slug,
      input.subtitle.trim() || "Curated doilyco home Essential",
      input.description.trim() ||
        "Crafted for everyday durability, comfort, and effortless cooking.",
      input.categoryId,
      input.badge?.trim() || "New Arrival",
      JSON.stringify(finalImages),
      JSON.stringify(cleanSpecs),
      JSON.stringify(
        cleanHighlights.length > 0
          ? cleanHighlights
          : [
              "Quality inspected by doilyco home",
              "Free doorstep delivery on all orders",
            ]
      ),
      JSON.stringify(
        cleanOffers.length > 0
          ? cleanOffers
          : [
              "Free Delivery on all orders (₹0 extra on UPI / Prepaid)",
              "COD available with ₹39 COD handling charge",
            ]
      ),
      input.isFeatured ? 1 : 0,
      input.isBestseller ? 1 : 0,
      createdAt
    );

    const insertVar = db.prepare(
      `
      INSERT INTO product_variants (
        id, product_id, sku, label, color_hex, price_cents, compare_at_cents, negotiated_cents, stock_qty
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    );

    variantsToCreate.forEach((v, idx) => {
      const varId = `var_${crypto.randomBytes(5).toString("hex")}`;
      const sku = `DLC-${suffix.toUpperCase()}-0${idx + 1}`;
      insertVar.run(
        varId,
        prodId,
        sku,
        v.label.trim() || `Option ${idx + 1}`,
        v.colorHex || "#1D2A49",
        Math.max(100, Math.round(v.priceCents)),
        v.compareAtCents ? Math.round(v.compareAtCents) : null,
        v.negotiatedCents ? Math.round(v.negotiatedCents) : null,
        Math.max(0, Math.round(v.stockQty))
      );
    });

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const prod = getProductBySlug(slug);
  if (!prod) throw new Error("Could not load newly created product.");
  return prod;
}

export function deleteProduct(productId: string): void {
  const db = getDb();
  db.prepare("DELETE FROM products WHERE id = ?").run(productId);
}

export function updateVariantStockAndPrice(
  variantId: string,
  updates: {
    stockQty?: number;
    priceCents?: number;
    compareAtCents?: number | null;
    negotiatedCents?: number | null;
  }
): boolean {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM product_variants WHERE id = ?`)
    .get(variantId) as Record<string, unknown> | undefined;
  if (!row) return false;

  const nextStock =
    updates.stockQty !== undefined
      ? Math.max(0, Math.round(updates.stockQty))
      : Number(row.stock_qty);
  const nextPrice =
    updates.priceCents !== undefined
      ? Math.max(100, Math.round(updates.priceCents))
      : Number(row.price_cents);
  const nextCompare =
    updates.compareAtCents !== undefined
      ? updates.compareAtCents
        ? Math.round(updates.compareAtCents)
        : null
      : row.compare_at_cents !== null
        ? Number(row.compare_at_cents)
        : null;
  const nextNegotiated =
    updates.negotiatedCents !== undefined
      ? updates.negotiatedCents
        ? Math.round(updates.negotiatedCents)
        : null
      : row.negotiated_cents !== null
        ? Number(row.negotiated_cents)
        : null;

  db.prepare(
    `UPDATE product_variants SET stock_qty = ?, price_cents = ?, compare_at_cents = ?, negotiated_cents = ? WHERE id = ?`
  ).run(nextStock, nextPrice, nextCompare, nextNegotiated, variantId);
  return true;
}

export function addProductReview(input: {
  productSlug: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
}): Review {
  const db = getDb();
  const product = getProductBySlug(input.productSlug);
  if (!product) throw new Error("Product not found.");

  const id = `rev_${crypto.randomBytes(5).toString("hex")}`;
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const createdAt = new Date().toISOString();

  db.prepare(
    `
    INSERT INTO reviews (id, product_id, author_name, rating, title, comment, verified, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `
  ).run(
    id,
    product.id,
    input.authorName.trim(),
    rating,
    input.title.trim(),
    input.comment.trim(),
    createdAt
  );

  const agg = db
    .prepare(
      `SELECT COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM reviews WHERE product_id = ?`
    )
    .get(product.id) as { cnt: number; avg_rating: number };

  db.prepare(
    `UPDATE products SET review_count = ?, rating = ? WHERE id = ?`
  ).run(
    Number(agg.cnt),
    Math.round(Number(agg.avg_rating) * 10) / 10,
    product.id
  );

  return {
    id,
    productId: product.id,
    authorName: input.authorName.trim(),
    rating,
    title: input.title.trim(),
    comment: input.comment.trim(),
    verified: true,
    createdAt,
  };
}
