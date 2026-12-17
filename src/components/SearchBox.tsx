"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ProductVisual from "./ProductVisual";
import { formatMoney } from "@/lib/config";
import type { ArtVariant } from "@/lib/types";

type Hit = {
  id: number; slug: string; name: string; botanical: string | null; category: string; price: number;
  art: ArtVariant; potColor: string; accent: string | null; imageUrl: string | null; stock: number;
};

const POPULAR = ["Monstera", "Snake plant", "Succulents", "Pet-safe", "Herbs", "Terracotta"];

/** Round search button that expands into a search bar with live suggestions. */
export default function SearchBox() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  // "/" opens search from anywhere; clicks outside close it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !open && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (open && wrap.current && !wrap.current.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 60);
  }, [open]);

  // Live suggestions, debounced.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setHits([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => {
          setHits(d.results);
          setTotal(d.total);
          setActive(-1);
          setLoading(false);
        })
        .catch(() => {});
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const go = (href: string) => {
    close();
    router.push(href);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && hits[active]) go(`/product/${hits[active].slug}`);
    else if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      if (q) setQ("");
      else close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(hits.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    }
  };

  const term = q.trim();
  return (
    <div ref={wrap} className={`search-x ${open ? "open" : ""}`}>
      <form role="search" onSubmit={submit} className="search-x-bar">
        <button
          type={open ? "submit" : "button"}
          className="search-x-icon"
          aria-label={open ? "Search" : "Open search"}
          onClick={(e) => {
            if (!open) {
              e.preventDefault();
              setOpen(true);
            }
          }}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search plants, pots, care…"
          aria-label="Search plants"
          aria-expanded={open && term.length >= 2}
          aria-controls="search-results"
          aria-activedescendant={active >= 0 ? `sr-${active}` : undefined}
          tabIndex={open ? 0 : -1}
          autoComplete="off"
        />
        {open && (
          <button type="button" className="search-x-close" onClick={() => (q ? setQ("") : close())} aria-label={q ? "Clear search" : "Close search"}>
            ✕
          </button>
        )}
      </form>

      {open && (
        <div className="search-x-panel" id="search-results" role="listbox">
          {term.length < 2 ? (
            <div className="search-x-popular">
              <small>Popular searches</small>
              <div className="chips">
                {POPULAR.map((p) => (
                  <button type="button" key={p} className="chip" onClick={() => setQ(p)}>{p}</button>
                ))}
              </div>
              <small className="muted search-x-hint">Tip: press <kbd>/</kbd> anywhere to search</small>
            </div>
          ) : loading && hits.length === 0 ? (
            <div className="search-x-empty muted">Searching the greenhouse…</div>
          ) : hits.length === 0 ? (
            <div className="search-x-empty">
              <b>No plants match “{term}”</b>
              <span className="muted">Try “fern”, “succulent” or “pot”.</span>
            </div>
          ) : (
            <>
              {hits.map((h, i) => (
                <Link
                  key={h.id}
                  id={`sr-${i}`}
                  role="option"
                  aria-selected={i === active}
                  href={`/product/${h.slug}`}
                  className={`search-x-hit ${i === active ? "active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={close}
                >
                  <span className="search-x-thumb">
                    <ProductVisual name={h.name} art={h.art} potColor={h.potColor} accent={h.accent} imageUrl={h.imageUrl} />
                  </span>
                  <span className="search-x-text">
                    <b>{h.name}</b>
                    <small>{h.botanical ?? h.category}</small>
                  </span>
                  <span className="search-x-price">{h.stock > 0 ? formatMoney(h.price) : <em>Sold out</em>}</span>
                </Link>
              ))}
              <button type="button" className="search-x-all" onClick={() => go(`/shop?q=${encodeURIComponent(term)}`)}>
                See all {total} result{total === 1 ? "" : "s"} for “{term}” →
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
