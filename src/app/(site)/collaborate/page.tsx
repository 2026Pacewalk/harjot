import Link from "next/link";
import { Suspense } from "react";
import { CollaborationForm } from "@/components/forms/collaboration-form";
import { AvailabilityNote } from "@/components/sections/profiles";
import { TrackedAnchor } from "@/components/ui/tracked-anchor";
import { WhatsApp } from "@/components/ui/icons";
import { Lines } from "@/components/ui/typography";
import { ReelWall } from "@/components/visual/reel-wall";
import { getContents, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/utils";
import { getPosters } from "@/lib/visuals";

export function generateMetadata() {
  return pageMetadata({
    path: "/collaborate",
    title: "Start a Collaboration",
    description: "Share your project brief for a Property1313 × Harjot Singh Bains collaboration, produced by PACEWALK.",
  });
}

const NEXT_STEPS = [
  ["Review", "Our collaboration team reads every brief."],
  ["Fit & availability", "We confirm suitability and dates."],
  ["Proposal", "You receive an approach and commercials."],
];

export default async function CollaboratePage() {
  const [settings, c, posters] = await Promise.all([getSettings(), getContents("home.startCollab", "formats"), getPosters(12)]);
  const content = c["home.startCollab"];
  const wa = whatsappHref(settings.contact.whatsappNumber, settings.contact.whatsappMessage);
  const formats = c.formats.items.map((f) => ({ key: f.key, title: f.title, summary: f.summary }));

  return (
    <div className="theme-dark grain relative overflow-hidden">
      <ReelWall posters={posters} columns={4} className="pointer-events-none absolute inset-x-0 top-0 h-[70svh] opacity-[0.16]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[75svh] bg-gradient-to-b from-ink/40 via-ink/80 to-ink" />
      <div aria-hidden className="pointer-events-none absolute -right-40 top-40 size-[40rem] rounded-full bg-bronze/15 blur-[150px]" />

      {/* ── Intro ─────────────────────────────────────────────── */}
      <section className="relative pb-12 pt-32 md:pb-16 md:pt-44">
        <div className="container-x">
          <div className="hero-rise max-w-5xl">
            <p className="eyebrow flex items-center gap-4 text-bronze-soft">
              <span className="hairline w-10" aria-hidden />
              Start a collaboration
            </p>
            <h1 className="mt-6 font-display text-display-2xl">
              <Lines text={content.heading.replace(/\.$/, "")} />
              <span className="italic text-bronze-soft">.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65 md:text-xl">{content.text}</p>
          </div>

          <div className="mt-12 grid gap-6 border-t border-white/12 pt-8 md:grid-cols-12 md:items-center">
            <ol className="grid gap-5 sm:grid-cols-3 md:col-span-8">
              {NEXT_STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="font-display text-3xl italic leading-none text-bronze-soft">{i + 1}</span>
                  <span>
                    <span className="block text-sm font-semibold text-ivory">{title}</span>
                    <span className="mt-0.5 block text-xs text-white/50">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-3 md:col-span-4 md:items-end">
              <AvailabilityNote settings={settings} dark />
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {wa ? (
                  <TrackedAnchor href={wa} event="whatsapp_click" label="collaborate-intro" className="inline-flex min-h-10 items-center gap-2 font-semibold text-ivory">
                    <WhatsApp size={17} /> Prefer WhatsApp?
                  </TrackedAnchor>
                ) : null}
                <Link href="/commercial-kit#request" className="inline-flex min-h-10 items-center text-white/60 underline decoration-white/25 underline-offset-4 hover:text-ivory">
                  Only need commercials?
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Brief studio ─────────────────────────────────────── */}
      <section className="relative pb-24 md:pb-36">
        <div className="container-x">
          <Suspense fallback={<FormSkeleton />}>
            <CollaborationForm posters={posters.map((p) => ({ url: p.url }))} formats={formats} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

function FormSkeleton() {
  return (
    <div aria-hidden className="grid gap-10 lg:grid-cols-12">
      <div className="hidden h-[32rem] bg-white/5 lg:col-span-4 lg:block" />
      <div className="space-y-6 bg-ivory p-8 lg:col-span-8">
        <div className="skeleton h-10 w-48" />
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton h-12" />
          ))}
        </div>
      </div>
    </div>
  );
}
