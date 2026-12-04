import Image from "next/image";
import Link from "next/link";
import { COPY } from "@/lib/content";

/** Header for the pages next to the guide (How it works, All aids, Help): same look as the guide's own. */
export default function SiteHeader({ active }: { active: "how" | "aids" | "help" }) {
  const t = COPY.nav;
  const items: { key: "how" | "aids" | "care" | "help"; href: string; label: string }[] = [
    { key: "how", href: "/how-it-works", label: t.links[0] },
    { key: "aids", href: "/aids", label: t.links[1] },
    { key: "care", href: "/?to=care", label: t.links[2] },
    { key: "help", href: "/help", label: t.links[3] },
  ];
  return (
    <header className="relative z-20 flex h-[72px] items-center gap-6 px-5 md:h-[84px] md:px-10 xl:px-[120px]">
      <Link href="/" aria-label={t.home} className="flex shrink-0 items-center gap-2.5">
        <span className="flex size-[34px] items-center justify-center rounded-[11px] bg-gradient-to-r from-teal to-teal-dark">
          <span className="font-display text-lg font-semibold leading-none text-white">V</span>
        </span>
        <span className="text-[19px] font-extrabold text-ink">{t.brand}</span>
        <span className="font-display hidden text-[19px] font-semibold italic text-teal sm:inline">{t.guide}</span>
      </Link>
      <nav aria-label="Main" className="hidden flex-1 justify-center gap-8 text-[15px] font-semibold text-ink lg:flex">
        {items.map((it) => (
          <Link key={it.key} href={it.href} aria-current={it.key === active ? "page" : undefined}
            className={`underline-offset-4 transition hover:underline ${it.key === active ? "text-teal underline" : "opacity-80 hover:opacity-100"}`}>
            {it.label}
          </Link>
        ))}
      </nav>
      <div className="ml-auto hidden items-center gap-2.5 rounded-full bg-ink/5 py-1.5 pl-1.5 pr-4 md:flex lg:ml-0">
        <Image src="/fr/guide-avatar.png" alt="" width={32} height={32} className="size-8 rounded-2xl bg-mint-strong object-cover" />
        <div className="leading-tight">
          <p className="text-[13px] font-bold">{t.guideName}</p>
          <p className="text-[11px] font-medium opacity-70">{t.guideSub}</p>
        </div>
      </div>
    </header>
  );
}
