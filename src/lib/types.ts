export type ArtVariant =
  | "monstera"
  | "snake"
  | "fern"
  | "succulent"
  | "aloe"
  | "cactus"
  | "palm"
  | "flower"
  | "trailing"
  | "herb"
  | "tree"
  | "seeds"
  | "pot"
  | "soil"
  | "can"
  | "bottle";

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  art: ArtVariant;
  sort: number;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  botanical: string | null;
  category_id: number;
  category_slug: string;
  category_name: string;
  price: number;
  compare_at: number | null;
  stock: number;
  short: string;
  description: string;
  light: string | null;
  water: string | null;
  care_level: string | null;
  pet_friendly: number;
  size: string | null;
  art: ArtVariant;
  pot_color: string;
  accent: string | null;
  image_url: string | null;
  featured: number;
  active: number;
  created_at: string;
  avg_rating: number | null;
  review_count: number;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  rating: number;
  title: string;
  body: string;
  status: "published" | "hidden";
  created_at: string;
  updated_at: string;
  author: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: "customer" | "admin";
  phone: string | null;
}

export interface Order {
  id: string;
  access_token: string;
  user_id: number | null;
  email: string;
  name: string;
  phone: string;
  address1: string;
  address2: string | null;
  city: string;
  state: string;
  postal: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: string | null;
  payment_method: string;
  payment_status: string;
  payment_ref: string | null;
  provider_order_id: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: string;
  product_id: number;
  name: string;
  price: number;
  qty: number;
  art: ArtVariant;
  pot_color: string;
  accent: string | null;
  image_url: string | null;
  slug: string;
}

/** What the browser keeps in the cart (prices are always re-checked on the server). */
export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  price: number;
  qty: number;
  art: ArtVariant;
  potColor: string;
  accent: string | null;
  imageUrl: string | null;
}
