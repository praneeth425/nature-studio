import Link from "next/link";
import PlantArt from "@/components/PlantArt";

export default function NotFound() {
  return (
    <div className="container" style={{ padding: "4rem 0 5rem" }}>
      <div className="empty">
        <PlantArt variant="cactus" accent="#e0607e" />
        <h1>This path is overgrown</h1>
        <p className="muted">We couldn&apos;t find that page. It may have been moved or sold out.</p>
        <Link href="/shop" className="btn btn-leaf">Back to the shop</Link>
      </div>
    </div>
  );
}
