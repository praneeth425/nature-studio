import type { Metadata } from "next";
import AuthForm from "./AuthForm";
import { DEMO_ACCOUNTS, demoAccountsEnabled } from "@/lib/demo";
import { FernSprig, MonsteraLeaf } from "@/components/Botanicals";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { next } = await searchParams;
  return (
    <div className="auth-wrap">
      <MonsteraLeaf className="auth-decor" style={{ left: "-80px", top: "20px", transform: "rotate(40deg)" }} color="#cfe0c3" />
      <FernSprig className="auth-decor" style={{ right: "4%", bottom: "-40px", width: "120px" }} color="#a7c98a" />
      <div className="panel auth-card">
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in</h1>
        <AuthForm
          mode="login"
          next={next ?? "/account"}
          demos={demoAccountsEnabled() ? DEMO_ACCOUNTS.map(({ label, email, password, role }) => ({ label, email, password, role })) : []}
        />
      </div>
    </div>
  );
}
