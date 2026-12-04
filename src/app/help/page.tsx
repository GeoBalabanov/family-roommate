import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { COPY } from "@/lib/content";

export const metadata: Metadata = { title: "Help · Vitalis Family guide" };

export default function HelpPage() {
  const t = COPY.help;
  return (
    <div className="min-h-screen bg-cream">
      <SiteHeader active="help" />
      <main className="mx-auto max-w-[860px] px-5 pb-20 pt-6 md:px-10">
        <p className="text-[13px] font-bold tracking-[1.3px] text-teal">{t.kicker}</p>
        <h1 className="font-display mt-3 text-[40px] font-semibold leading-[1.08] tracking-[-1px] md:text-[56px]">{t.title}</h1>
        <p className="mt-4 text-[17px] font-medium leading-relaxed text-muted md:text-lg">{t.lead}</p>

        <div className="mt-10 flex flex-col gap-3">
          {t.faq.map((f, i) => (
            <details key={f.q} open={i === 0} className="group rounded-[22px] bg-white px-6 py-5 shadow-[0_6px_16px_rgba(15,51,48,0.06)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold">
                {f.q}
                <span className="text-xl text-teal transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 text-[15px] font-medium leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>

        <section className="mt-12 flex flex-col items-start gap-4 rounded-[28px] bg-gradient-to-r from-[#dbf2e8] to-[#f7fcf7] p-7">
          <h2 className="font-display text-[28px] font-semibold">{t.contactTitle}</h2>
          <p className="text-[15px] font-medium text-muted">{t.contactBody}</p>
          <Link href="/?to=care" className="rounded-[29px] bg-gradient-to-r from-teal to-teal-dark px-7 py-4 text-[17px] font-bold text-white shadow-[0_10px_22px_rgba(15,76,72,0.28)]">{t.contact}</Link>
        </section>
      </main>
    </div>
  );
}
