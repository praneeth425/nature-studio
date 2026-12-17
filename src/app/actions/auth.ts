"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/auth";
import { get, run } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { DEMO_ACCOUNTS, demoAccountsEnabled } from "@/lib/demo";

export type AuthState = { error?: string } | undefined;

const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/account";
};

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await get<{ id: number; password_hash: string }>("SELECT id, password_hash FROM users WHERE email = ?", email);
  if (!user || !verifyPassword(password, user.password_hash)) return { error: "That email and password don't match." };
  // If demo accounts are switched off, their (public) passwords must not work either.
  if (!demoAccountsEnabled() && DEMO_ACCOUNTS.some((d) => d.email === email)) return { error: "Demo accounts are switched off." };
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function register(_: AuthState, form: FormData): Promise<AuthState> {
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const phone = String(form.get("phone") ?? "").trim().slice(0, 20) || null;
  const password = String(form.get("password") ?? "");
  if (!name) return { error: "Please tell us your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Please enter a valid email." };
  if (password.length < 8) return { error: "Use at least 8 characters for your password." };
  if (await get("SELECT id FROM users WHERE email = ?", email)) return { error: "An account with that email already exists. Try signing in." };

  const { lastInsertRowid } = await run("INSERT INTO users (email, name, phone, password_hash) VALUES (?, ?, ?, ?)", email, name, phone, hashPassword(password));
  await createSession(lastInsertRowid);
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
