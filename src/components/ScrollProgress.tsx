"use client";

import { useEffect, useState } from "react";

const R = 22;
const CIRC = 2 * Math.PI * R;

/** Floating button whose ring fills as you scroll; click to go back to the top. */
export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setVisible(window.scrollY > 320);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const done = progress > 0.98;
  return (
    <button
      type="button"
      className={`scroll-progress ${visible ? "show" : ""} ${done ? "done" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={`Back to top (${Math.round(progress * 100)}% scrolled)`}
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">
        <circle cx="26" cy="26" r={R} className="sp-track" />
        <circle cx="26" cy="26" r={R} className="sp-ring" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - progress)} />
      </svg>
      <span className="sp-icon" aria-hidden="true">
        {done ? (
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 21c0-6 1-11 7-15-1 7-3 10-7 11" fill="currentColor" /><path d="M12 21c0-5-2-8-7-10 0 5 3 8 7 8" fill="currentColor" opacity=".7" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></svg>
        )}
      </span>
    </button>
  );
}
