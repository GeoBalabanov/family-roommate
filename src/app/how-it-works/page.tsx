import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { COPY } from "@/lib/content";

export const metadata: Metadata = { title: "How it works · Vitalis Family guide" };

export default function HowItWorksPage() {
  const t = COPY.howItWorks;
  return (
    <div className="min-h-screen bg-cream">
      <SiteHeader active="how" />
      <main className="mx-auto max-w-[1100px] px-5 pb-20 pt-6 md:px-10">
        <p className="text-[13px] font-bold tracking-[1.3px] text-teal">{t.kicker}</p>
        <h1 className="font-display mt-3 max-w-[820px] text-[40px] font-semibold leading-[1.08] tracking-[-1px] md:text-[56px]">{t.title}</h1>
        <p className="mt-4 max-w-[700px] text-[17px] font-medium leading-relaxed text-muted md:text-lg">{t.lead}</p>

        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {t.steps.map((st, i) => (
            <li key={st.title} className="rounded-[28px] bg-white p-6 shadow-[0_8px_20px_rgba(15,51,48,0.07)]">
              <span className="flex size-11 items-center justify-center rounded-full bg-mint text-lg font-bold text-teal">{i + 1}</span>
              <h2 className="mt-4 text-xl font-bold">{st.title}</h2>
              <p className="mt-2 text-[15px] font-medium leading-relaxed text-muted">{st.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href="/" className="rounded-[29px] bg-gradient-to-r from-teal to-teal-dark px-7 py-4 text-[17px] font-bold text-white shadow-[0_10px_22px_rgba(15,76,72,0.28)]">{t.start}</Link>
          <Link href="/aids" className="text-[15px] font-bold text-teal underline underline-offset-4">{COPY.welcome.allAids}</Link>
        </div>

        <section className="mt-14 max-w-[720px] rounded-[24px] bg-mint px-6 py-5">
          <h2 className="text-[17px] font-bold">🛡️&nbsp; {t.noteTitle}</h2>
          <p className="mt-2 text-[15px] font-medium leading-relaxed text-ink/80">{t.note}</p>
        </section>
      </main>
    </div>
  );
}
