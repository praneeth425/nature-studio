import type { Metadata } from "next";
import WishlistView from "./WishlistView";
import { getCurrentUser } from "@/lib/auth";
import { EucalyptusBranch } from "@/components/Botanicals";

export const metadata: Metadata = { title: "Your wishlist" };

export default async function WishlistPage() {
  const user = await getCurrentUser();
  return (
    <>
      <div className="page-head">
        <EucalyptusBranch className="decor" />
        <div className="container">
          <span className="eyebrow">Saved for later</span>
          <h1>Your wishlist</h1>
        </div>
      </div>
      <div className="container" style={{ paddingBottom: "4rem" }}>
        <WishlistView signedIn={!!user} />
      </div>
    </>
  );
}
