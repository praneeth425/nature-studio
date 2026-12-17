/*
 * Demo logins for trying the store while developing.
 * On by default in development, off in production. Override with
 * DEMO_ACCOUNTS=true / false in .env.local.
 */

export const DEMO_ACCOUNTS = [
  { role: "admin" as const, label: "Demo admin", name: "Demo Admin", email: "demo-admin@naturestudio.local", password: "admin123" },
  { role: "customer" as const, label: "Demo customer", name: "Demo Customer", email: "demo-user@naturestudio.local", password: "user1234" },
];

export function demoAccountsEnabled(): boolean {
  const flag = process.env.DEMO_ACCOUNTS;
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV !== "production";
}
