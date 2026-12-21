import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { buttonClasses } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <div className="theme-dark grain flex min-h-dvh flex-col">
      <header className="container-x flex h-20 items-center">
        <Logo onDark />
      </header>
      <main className="container-x flex flex-1 flex-col justify-center pb-24">
        <p className="eyebrow text-bronze-soft">404</p>
        <h1 className="mt-6 font-display text-display-2xl">
          This page isn&apos;t
          <br />
          in the edit.
        </h1>
        <p className="mt-8 max-w-lg text-lg text-white/65">The link may be outdated, or the project may have moved.</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={buttonClasses("light", "lg")}>
            Back to home
          </Link>
          <Link href="/portfolio" className={buttonClasses("outline-light", "lg")}>
            Explore portfolio
          </Link>
        </div>
      </main>
    </div>
  );
}
