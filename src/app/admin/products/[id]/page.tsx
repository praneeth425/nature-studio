import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "./ProductForm";
import { getProductById, listCategories } from "@/lib/catalog";

export default async function EditProduct({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const product = id === "new" ? null : await getProductById(Number(id)) ?? null;
  if (id !== "new" && !product) notFound();
  return (
    <>
      <div className="section-head">
        <h1 style={{ fontSize: "2.2rem", margin: 0 }}>{product ? product.name : "New product"}</h1>
        {product && <Link className="link" href={`/product/${product.slug}`}>View in store →</Link>}
      </div>
      <ProductForm key={product?.id ?? "new"} product={product} categories={await listCategories()} saved={saved === "1"} />
    </>
  );
}
