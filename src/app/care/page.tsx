import type { Metadata } from "next";
import Link from "next/link";
import { FernSprig } from "@/components/Botanicals";

export const metadata: Metadata = { title: "Plant care guide" };

export default function CarePage() {
  return (
    <>
      <div className="page-head">
        <FernSprig className="decor" />
        <div className="container">
          <span className="eyebrow">From our gardeners</span>
          <h1>Plant care, simply</h1>
          <p className="muted">Five habits that keep almost every plant happy.</p>
        </div>
      </div>
      <div className="container prose">
        <h2>☀️ 1. Find the right light</h2>
        <p>Light is a plant&apos;s food. <b>Bright, indirect light</b> (near a window but out of harsh afternoon sun) suits most leafy houseplants. Succulents, cacti, herbs and flowering plants want <b>direct sun</b> for several hours a day. Snake plants, pothos and peace lilies tolerate <b>low light</b>.</p>
        <h2>💧 2. Water by touch, not by calendar</h2>
        <p>Push a finger 3–5 cm into the soil. If it&apos;s dry, water slowly until it drains from the bottom, then empty the saucer. Overwatering kills more houseplants than anything else.</p>
        <h2>🪴 3. Always have drainage</h2>
        <p>Use pots with a hole. If you love a decorative pot without one, keep the plant in its nursery pot and set it inside.</p>
        <h2>🌱 4. Feed during the growing season</h2>
        <p>From spring to early autumn, top-dress with <Link className="link" href="/product/vermicompost">vermicompost</Link> every 6–8 weeks or use a diluted liquid feed monthly. Rest in winter.</p>
        <h2>🐛 5. Check leaves weekly</h2>
        <p>Look under leaves for webbing, white fluff or sticky spots. Wipe leaves clean and spray with <Link className="link" href="/product/neem-oil-spray">neem oil</Link> at the first sign of pests.</p>
        <h2>When your plant arrives</h2>
        <ul>
          <li>Unbox it right away and let it rest in bright, indirect light for a few days.</li>
          <li>Don&apos;t repot for 2–3 weeks; let it settle into your home first.</li>
          <li>A yellow leaf or two after travel is normal.</li>
        </ul>
      </div>
    </>
  );
}
