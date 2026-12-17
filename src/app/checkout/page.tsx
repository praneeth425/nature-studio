import type { Metadata } from "next";
import CheckoutForm from "./CheckoutForm";
import CheckoutSteps from "@/components/CheckoutSteps";
import { getCurrentUser } from "@/lib/auth";
import { availableMethods } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  return (
    <>
      <div className="page-head">
        <div className="container">
          <span className="eyebrow">Secure checkout</span>
          <h1>Where should we send your plants?</h1>
          <CheckoutSteps current={2} />
          {!user && (
            <p className="muted">
              Checking out as a guest. <a className="link" href="/login?next=/checkout">Sign in</a> to save your orders.
            </p>
          )}
        </div>
      </div>
      <div className="container">
        <CheckoutForm
          methods={availableMethods()}
          user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
          cancelled={sp.cancelled === "1"}
        />
      </div>
    </>
  );
}
