import type { Metadata } from "next";
import AuthForm from "../login/AuthForm";
import { EucalyptusBranch, MonsteraLeaf } from "@/components/Botanicals";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { next } = await searchParams;
  return (
    <div className="auth-wrap">
      <MonsteraLeaf className="auth-decor" style={{ right: "-80px", top: "20px", transform: "rotate(-40deg)" }} color="#cfe0c3" />
      <EucalyptusBranch className="auth-decor" style={{ left: "5%", bottom: "-30px", width: "110px" }} />
      <div className="panel auth-card">
        <span className="eyebrow">Join the garden</span>
        <h1>Create your account</h1>
        <AuthForm mode="register" next={next ?? "/account"} />
      </div>
    </div>
  );
}
