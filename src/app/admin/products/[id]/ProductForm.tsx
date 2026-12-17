"use client";

import { useActionState, useState } from "react";
import { saveProduct, type FormState } from "../../actions";
import PlantArt from "@/components/PlantArt";
import type { ArtVariant, Category, Product } from "@/lib/types";
import { CARE_LABELS, LIGHT_LABELS, WATER_LABELS } from "@/lib/config";

const ART: ArtVariant[] = ["monstera", "snake", "fern", "succulent", "aloe", "cactus", "palm", "flower", "trailing", "herb", "tree", "seeds", "pot", "soil", "can", "bottle"];
const POTS = ["#c8693f", "#efe4cf", "#9cb59a", "#3b4540", "#f5f1e8", "#dba79a", "#d6a24a"];

export default function ProductForm({ product, categories, saved }: { product: Product | null; categories: Category[]; saved: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, saved ? { ok: "Product created." } : undefined);
  const [art, setArt] = useState<ArtVariant>(product?.art ?? "monstera");
  const [pot, setPot] = useState(product?.pot_color ?? "#c8693f");
  const [accent, setAccent] = useState(product?.accent ?? "");
  const p = product;
  const money = (v: number | null | undefined) => (v == null ? "" : (v / 100).toString());

  return (
    <form action={action} className="cart-layout" style={{ gridTemplateColumns: "1fr 300px" }}>
      <div className="panel">
        {state?.error && <div className="alert alert-error">{state.error}</div>}
        {state?.ok && <div className="alert alert-ok">{state.ok}</div>}
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <div className="grid-2">
          <div className="field"><label>Name</label><input name="name" required defaultValue={p?.name} /></div>
          <div className="field"><label>Botanical name</label><input name="botanical" defaultValue={p?.botanical ?? ""} /></div>
        </div>
        <div className="grid-2">
          <div className="field"><label>URL slug (auto if blank)</label><input name="slug" defaultValue={p?.slug} /></div>
          <div className="field">
            <label>Category</label>
            <select name="category_id" defaultValue={p?.category_id ?? categories[0]?.id}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid-3">
          <div className="field"><label>Price (₹)</label><input name="price" type="number" step="0.01" min="0" required defaultValue={money(p?.price)} /></div>
          <div className="field"><label>Compare-at price (₹)</label><input name="compare_at" type="number" step="0.01" min="0" defaultValue={money(p?.compare_at)} /></div>
          <div className="field"><label>Stock</label><input name="stock" type="number" min="0" step="1" required defaultValue={p?.stock ?? 0} /></div>
        </div>
        <div className="field"><label>One-line summary</label><input name="short" defaultValue={p?.short} /></div>
        <div className="field"><label>Description</label><textarea name="description" rows={4} defaultValue={p?.description} /></div>
        <div className="grid-3">
          <div className="field">
            <label>Light</label>
            <select name="light" defaultValue={p?.light ?? ""}><option value="">—</option>{Object.entries(LIGHT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <div className="field">
            <label>Water</label>
            <select name="water" defaultValue={p?.water ?? ""}><option value="">—</option>{Object.entries(WATER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <div className="field">
            <label>Care level</label>
            <select name="care_level" defaultValue={p?.care_level ?? ""}><option value="">—</option>{Object.entries(CARE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
        </div>
        <div className="field"><label>Size</label><input name="size" defaultValue={p?.size ?? ""} placeholder="e.g. 40–50 cm with pot" /></div>
        <div className="field">
          <label>Photo URL (optional, replaces the illustration)</label>
          <input name="image_url" defaultValue={p?.image_url ?? ""} placeholder="https://… or /images/monstera.jpg" />
        </div>
        <div className="row-actions" style={{ gap: "1.4rem" }}>
          <label className="check"><input type="checkbox" name="pet_friendly" defaultChecked={!!p?.pet_friendly} /> Pet-safe</label>
          <label className="check"><input type="checkbox" name="featured" defaultChecked={!!p?.featured} /> Featured on home page</label>
          <label className="check"><input type="checkbox" name="active" defaultChecked={p ? !!p.active : true} /> Visible in store</label>
        </div>
      </div>

      <aside className="panel">
        <h3>Illustration</h3>
        <div style={{ background: "var(--mist)", borderRadius: 20, marginBottom: "1rem" }}>
          <PlantArt variant={art} pot={pot} accent={accent || null} />
        </div>
        <div className="field">
          <label>Style</label>
          <select name="art" value={art} onChange={(e) => setArt(e.target.value as ArtVariant)}>
            {ART.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Pot colour</label>
          <div className="row-actions">
            {POTS.map((c) => (
              <button type="button" key={c} onClick={() => setPot(c)} aria-label={c}
                style={{ width: 28, height: 28, borderRadius: "50%", background: c, border: pot === c ? "3px solid var(--forest)" : "1px solid var(--line)", cursor: "pointer" }} />
            ))}
          </div>
          <input type="hidden" name="pot_color" value={pot} />
        </div>
        <div className="field">
          <label>Accent colour (flowers, leaves, fruit)</label>
          <input name="accent" value={accent} onChange={(e) => setAccent(e.target.value)} placeholder="#e0607e" />
        </div>
        <button className="btn btn-lg btn-leaf btn-block" disabled={pending}>{pending ? "Saving…" : "Save product"}</button>
      </aside>
    </form>
  );
}
