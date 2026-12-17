import { NextResponse } from "next/server";
import { quote, sanitizeLines } from "@/lib/orders";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json(await quote(sanitizeLines(body.items), body.coupon ?? null));
}
