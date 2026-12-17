import type { Metadata } from "next";
import CartView from "./CartView";
import { FernSprig } from "@/components/Botanicals";
import CheckoutSteps from "@/components/CheckoutSteps";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <>
      <div className="page-head">
        <FernSprig className="decor" />
        <div className="container">
          <span className="eyebrow">Almost home</span>
          <h1>Your cart</h1>
          <CheckoutSteps current={1} />
        </div>
      </div>
      <div className="container">
        <CartView />
      </div>
    </>
  );
}
