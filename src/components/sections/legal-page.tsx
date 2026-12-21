import type { ContentOf } from "@/lib/content-schema";
import { RichText } from "../ui/typography";

export function LegalPage({ content }: { content: ContentOf<"legal.privacy"> }) {
  return (
    <article className="pb-24 pt-32 md:pb-36 md:pt-44">
      <div className="container-x grid gap-10 md:grid-cols-12">
        <header className="md:col-span-4">
          <p className="eyebrow text-bronze-ink">Legal</p>
          <h1 className="mt-5 font-display text-display-lg">{content.title}</h1>
          {content.updated ? <p className="mt-4 text-sm text-stone">{content.updated}</p> : null}
        </header>
        <RichText text={content.body} className="max-w-2xl text-[1.02rem] leading-relaxed text-ink/80 md:col-span-8" />
      </div>
    </article>
  );
}
