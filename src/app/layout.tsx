import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { WishlistProvider } from "@/components/WishlistProvider";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistIds } from "@/lib/wishlist";
import { CartToast } from "@/components/CartBits";
import ScrollProgress from "@/components/ScrollProgress";
import { Footer, Header } from "@/components/SiteChrome";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", weight: ["400", "600", "700"], style: ["normal", "italic"] });
const body = Nunito_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Nature Studio · Plant Nursery", template: "%s · Nature Studio" },
  description: "Nursery-grown indoor plants, flowering plants, succulents, herbs, seeds, pots and plant care, delivered to your door.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <CartProvider>
          <WishlistProvider signedIn={!!user} initialIds={user ? await getWishlistIds(user.id) : []}>
            <Header />
            <main>{children}</main>
            <Footer />
            <CartToast />
            <ScrollProgress />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
