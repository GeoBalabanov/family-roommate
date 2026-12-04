import type { Metadata } from "next";
import Link from "next/link";
import { AidIcon, Tag } from "@/components/AidBits";
import SiteHeader from "@/components/SiteHeader";
import { AIDS, COPY, VILANS_URL, type AidId, type Stage } from "@/lib/content";

export const metadata: Metadata = { title: "All aids · Vitalis Family guide" };

const STAGES: Stage[] = ["early", "middle", "late"];

export default function AllAidsPage() {
  const t = COPY.allAids;
  const ids = Object.keys(AIDS) as AidId[];
  return (
    <div className="min-h-screen bg-cream">
    <SiteHeader active="aids" />
    <main className="mx-auto max-w-[1200px] px-5 pb-20 pt-6 md:px-10">
      <Link href="/" className="text-[15px] font-semibold text-teal">{t.back}</Link>
      <p className="mt-8 text-[13px] font-bold tracking-[1.3px] text-teal">{t.kicker}</p>
      <h1 className="font-display mt-3 text-[40px] font-semibold leading-[1.08] tracking-[-1px] md:text-[56px]">{t.title}</h1>
      <p className="mt-4 max-w-[720px] text-[17px] font-medium leading-relaxed text-muted">{t.lead}</p>

      {STAGES.map((stage) => {
        // An aid that fits several stages is listed under the earliest one.
        const inStage = ids.filter((id) => AIDS[id].stages[0] === stage);
        return (
          <section key={stage} className="mt-12">
            <h2 className="text-[22px] font-bold">{COPY.stages[stage]} <span className="text-muted">· {inStage.length}</span></h2>
            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {inStage.map((id) => {
                const a = COPY.aid[id];
                return (
                  <li key={id} className="flex flex-col gap-3 rounded-[26px] bg-white p-5 shadow-[0_8px_20px_rgba(15,51,48,0.07)]">
                    <div className="flex items-center gap-3.5">
                      <AidIcon id={id} box="size-14 rounded-[16px]!" inner="size-11" emoji="text-[30px]" />
                      <h3 className="font-display text-[22px] font-semibold leading-tight">{a.name}</h3>
                    </div>
                    <p className="flex-1 text-[15px] font-medium leading-relaxed text-muted">{a.short}</p>
                    {a.note && <p className="rounded-xl bg-[#fff7e6] px-3 py-2 text-[13px] font-medium leading-snug text-gold-dark">⚠️ {a.note}</p>}
                    <div className="flex flex-wrap items-center gap-2">
                      <Tag by={AIDS[id].arrangedBy} />
                      {AIDS[id].stages.length > 1 && (
                        <span className="text-xs font-semibold text-muted">{AIDS[id].stages.map((s) => COPY.stages[s]).join(" · ")}</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <p className="mt-14 max-w-[720px] text-sm font-medium leading-relaxed text-muted">
        {t.sourceNote}{" "}
        <a href={VILANS_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal underline underline-offset-2">
          {COPY.detail.sourceLink}
        </a>
      </p>
    </main>
    </div>
  );
}
