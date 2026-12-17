"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { login, register, type AuthState } from "../actions/auth";

type Demo = { label: string; email: string; password: string; role: "admin" | "customer" };

export default function AuthForm({ mode, next, demos = [] }: { mode: "login" | "register"; next: string; demos?: Demo[] }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : register, undefined);
  const form = useRef<HTMLFormElement>(null);

  const signInAs = (d: Demo) => {
    const f = form.current;
    if (!f) return;
    (f.elements.namedItem("email") as HTMLInputElement).value = d.email;
    (f.elements.namedItem("password") as HTMLInputElement).value = d.password;
    // Admins land on the dashboard unless they were heading somewhere specific.
    if (d.role === "admin" && next === "/account") (f.elements.namedItem("next") as HTMLInputElement).value = "/admin";
    f.requestSubmit();
  };

  return (
    <form action={action} ref={form}>
      {demos.length > 0 && (
        <div className="demo-box">
          <div className="demo-head"><b>Demo accounts</b><span>development only</span></div>
          <div className="demo-btns">
            {demos.map((d) => (
              <button key={d.email} type="button" className="demo-btn" disabled={pending} onClick={() => signInAs(d)}>
                <span className="demo-ic">{d.role === "admin" ? "🧑‍🌾" : "🪴"}</span>
                <span>
                  <b>Sign in as {d.label.replace("Demo ", "")}</b>
                  <small>{d.email} · {d.password}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="demo-or"><span>or sign in with your own account</span></div>
        </div>
      )}
      {state?.error && <div className="alert alert-error">{state.error}</div>}
      <input type="hidden" name="next" value={next} />
      {mode === "register" && (
        <>
          <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" required autoComplete="name" /></div>
          <div className="field"><label htmlFor="phone">Phone (optional)</label><input id="phone" name="phone" autoComplete="tel" /></div>
        </>
      )}
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={mode === "register" ? 8 : undefined} autoComplete={mode === "login" ? "current-password" : "new-password"} />
      </div>
      <button className="btn btn-lg btn-leaf btn-block" disabled={pending}>
        {pending ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
      <p className="muted" style={{ textAlign: "center", marginTop: "1.2rem", fontSize: "0.92rem" }}>
        {mode === "login" ? (
          <>New here? <Link className="link" href={`/register?next=${encodeURIComponent(next)}`}>Create an account</Link></>
        ) : (
          <>Already have an account? <Link className="link" href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></>
        )}
      </p>
    </form>
  );
}
