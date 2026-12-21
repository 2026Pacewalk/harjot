import type { Faq } from "@prisma/client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Plus, WhatsApp } from "../ui/icons";
import { Lines } from "../ui/typography";

export function FaqList({ faqs, numbered = true }: { faqs: Faq[]; numbered?: boolean }) {
  return (
    <div className="border-t border-line">
      {faqs.map((f, i) => (
        <details key={f.id} className="group border-b border-line transition-colors open:bg-ivory/60">
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-5 py-5 text-left [&::-webkit-details-marker]:hidden">
            {numbered ? (
              <span className="w-8 shrink-0 font-display text-xl italic tabular-nums text-ink/25 transition-colors group-open:text-bronze">{String(i + 1).padStart(2, "0")}</span>
            ) : null}
            <span className="flex-1 text-[1.05rem] font-medium leading-snug transition-colors group-hover:text-bronze-ink md:text-[1.2rem]">{f.question}</span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-ink/15 transition-all duration-500 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-ivory">
              <Plus size={16} />
            </span>
          </summary>
          <div className={cn("max-w-2xl pb-6 pr-12 leading-relaxed text-stone", numbered && "pl-[3.25rem]")}>
            <Lines text={f.answer} />
          </div>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ faqs, content, whatsappHref, index = "18" }: { faqs: Faq[]; content: { label: string; heading: string }; whatsappHref?: string | null; index?: string }) {
  if (!faqs.length) return null;
  return (
    <section className="section-y bg-paper" id="faq">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28" data-reveal>
            <div className="mb-6 flex items-center gap-4 text-bronze-ink">
              <span className="eyebrow tabular-nums">{index}</span>
              <span className="hairline w-10" aria-hidden />
              <span className="eyebrow">{content.label}</span>
            </div>
            <h2 className="font-display text-display-lg">
              <Lines text={content.heading} />
            </h2>
            <p className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-[4rem] leading-none tabular-nums">{faqs.length}</span>
              <span className="eyebrow !text-[0.6rem] text-stone">answers, straight</span>
            </p>

            <div className="theme-dark grain relative mt-10 hidden overflow-hidden p-7 lg:block">
              <span aria-hidden className="absolute -right-4 -top-8 font-display text-[9rem] italic leading-none text-white/[0.05]">?</span>
              <p className="relative font-display text-[1.8rem] leading-tight">Still have a question?</p>
              <p className="relative mt-2 text-sm text-white/60">Talk to the collaboration team directly.</p>
              <div className="relative mt-6 flex flex-col gap-2">
                {whatsappHref ? (
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ivory hover:text-bronze-soft">
                    <WhatsApp size={17} /> WhatsApp us
                  </a>
                ) : null}
                <Link href="/contact" className="inline-flex min-h-11 items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ivory hover:text-bronze-soft">
                  Contact the team <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-8" data-reveal>
          <FaqList faqs={faqs} />
        </div>
      </div>
    </section>
  );
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
