"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClasses } from "@/components/ui/button";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex min-h-[80svh] items-center pb-20 pt-32">
      <div className="container-x max-w-3xl">
        <p className="eyebrow text-bronze-ink">Something went wrong</p>
        <h1 className="mt-6 font-display text-display-xl">We couldn&apos;t load this page.</h1>
        <p className="mt-6 text-lg text-stone">Please try again. If it keeps happening, contact the collaboration team.</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={reset} className={buttonClasses("primary", "lg")}>
            Try again
          </button>
          <Link href="/contact" className={buttonClasses("outline", "lg")}>
            Contact
          </Link>
        </div>
        {error.digest ? <p className="mt-8 text-xs text-stone">Reference: {error.digest}</p> : null}
      </div>
    </section>
  );
}
