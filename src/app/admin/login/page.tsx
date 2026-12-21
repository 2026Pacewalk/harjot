import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in · Collaboration Admin",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/admin");

  return (
    <div className="grid min-h-dvh md:grid-cols-2">
      <div className="theme-dark grain hidden flex-col justify-between p-12 md:flex">
        <p className="eyebrow text-bronze-soft">Property1313 × Harjot Singh Bains</p>
        <div>
          <p className="font-display text-display-xl">
            Collaboration
            <br />
            admin
          </p>
          <p className="mt-6 max-w-sm text-white/55">Leads, content, commercials and settings — managed by PACEWALK.</p>
        </div>
        <p className="text-xs text-white/40">Authorised users only. Activity is logged.</p>
      </div>
      <div className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <p className="eyebrow text-bronze-ink md:hidden">Collaboration admin</p>
          <h1 className="mt-3 font-display text-4xl">Sign in</h1>
          <p className="mt-2 text-sm text-stone">Use your PACEWALK admin account.</p>
          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
