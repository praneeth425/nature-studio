import { all, get, type SqlArg } from "./db";
import type { Category, Product } from "./types";

const SELECT = `SELECT p.*, c.slug AS category_slug, c.name AS category_name,
    (SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = p.id AND r.status = 'published') AS avg_rating,
    (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id AND r.status = 'published') AS review_count
  FROM products p JOIN categories c ON c.id = p.category_id`;

export interface ProductFilters {
  q?: string;
  category?: string;
  light?: string;
  care?: string;
  pet?: boolean;
  inStock?: boolean;
  maxPrice?: number;
  sort?: string;
}

export const SORTS: Record<string, { label: string; sql: string }> = {
  featured: { label: "Featured", sql: "p.featured DESC, p.id ASC" },
  rating: { label: "Top rated", sql: "avg_rating IS NULL, avg_rating DESC, review_count DESC" },
  newest: { label: "Newest", sql: "p.created_at DESC, p.id DESC" },
  "price-asc": { label: "Price: low to high", sql: "p.price ASC" },
  "price-desc": { label: "Price: high to low", sql: "p.price DESC" },
  name: { label: "Name A–Z", sql: "p.name COLLATE NOCASE ASC" },
};

export async function listCategories(): Promise<Category[]> {
  return all<Category>("SELECT * FROM categories ORDER BY sort, name");
}

export async function getCategory(slug: string): Promise<Category | undefined> {
  return get<Category>("SELECT * FROM categories WHERE slug = ?", slug);
}

export async function listProducts(f: ProductFilters = {}, opts: { includeInactive?: boolean } = {}): Promise<Product[]> {
  const where: string[] = [];
  const params: SqlArg[] = [];
  if (!opts.includeInactive) where.push("p.active = 1");
  if (f.q) {
    where.push("(p.name LIKE ? OR p.botanical LIKE ? OR p.short LIKE ? OR c.name LIKE ?)");
    const like = `%${f.q}%`;
    params.push(like, like, like, like);
  }
  if (f.category) {
    where.push("c.slug = ?");
    params.push(f.category);
  }
  if (f.light) {
    where.push("p.light = ?");
    params.push(f.light);
  }
  if (f.care) {
    where.push("p.care_level = ?");
    params.push(f.care);
  }
  if (f.pet) where.push("p.pet_friendly = 1");
  if (f.inStock) where.push("p.stock > 0");
  if (f.maxPrice) {
    where.push("p.price <= ?");
    params.push(f.maxPrice);
  }
  const order = (SORTS[f.sort ?? ""] ?? SORTS.featured).sql;
  const sql = `${SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${order}`;
  return all<Product>(sql, ...params);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return get<Product>(`${SELECT} WHERE p.slug = ? AND p.active = 1`, slug);
}

export async function getProductById(id: number): Promise<Product | undefined> {
  return get<Product>(`${SELECT} WHERE p.id = ?`, id);
}

export async function featuredProducts(limit = 8): Promise<Product[]> {
  return all<Product>(`${SELECT} WHERE p.active = 1 AND p.featured = 1 ORDER BY p.id LIMIT ?`, limit);
}

/** Active products by id, in the order given (used by the wishlist page). */
export async function productsByIds(ids: number[]): Promise<Product[]> {
  const clean = [...new Set(ids.filter((n) => Number.isInteger(n) && n > 0))].slice(0, 200);
  if (clean.length === 0) return [];
  const rows = await all<Product>(`${SELECT} WHERE p.active = 1 AND p.id IN (${clean.map(() => "?").join(",")})`, ...clean);
  const byId = new Map(rows.map((r) => [r.id, r]));
  return clean.map((id) => byId.get(id)).filter((p): p is Product => !!p);
}

export async function relatedProducts(p: Product, limit = 4): Promise<Product[]> {
  return all<Product>(
    `${SELECT} WHERE p.active = 1 AND p.category_id = ? AND p.id != ? ORDER BY p.featured DESC, RANDOM() LIMIT ?`,
    p.category_id,
    p.id,
    limit,
  );
}
