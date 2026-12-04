"use client";

import { useEffect, useRef, useState } from "react";
import { AIDS, COPY, SUGGESTIONS, TOPICS, type AidId, type TopicId } from "@/lib/content";
import Image from "next/image";
import { Tag } from "./AidBits";

/**
 * "A walk through what could help" — inspired by Cartier's Into the Wild landing page (Stan's tip):
 * the guide walks ahead through a quiet, pale world, and scrolling moves you forward with her.
 * Every aid is a framed card along the path; the one you pass gets the big title and "Discover".
 */

/** One station per aid, grouped by the first topic that suggests it. */
const STATIONS: { id: AidId; topic: TopicId }[] = (() => {
  const seen = new Set<AidId>();
  const out: { id: AidId; topic: TopicId }[] = [];
  for (const tp of TOPICS) {
    for (const id of SUGGESTIONS[tp.id] ?? []) {
      if (!seen.has(id)) { seen.add(id); out.push({ id, topic: tp.id }); }
    }
  }
  return out;
})();

const N = STATIONS.length;
const STEP_VH = 0.75;          // scroll distance per station, in viewport heights
const DEPTH = 760;             // px between stations along the path
export default function AidWalk({ guide, startAt, onOpen, onBack }: {
  guide: React.ReactNode;
  startAt: number;
  onOpen: (id: AidId, station: number) => void;
  onBack: () => void;
}) {
  const t = COPY;
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(-1);   // -1 = intro, before the first aid

  const stationTop = (i: number) => {
    const el = sectionRef.current;
    if (!el) return 0;
    return el.offsetTop + (i + 1) * STEP_VH * window.innerHeight;
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    // Come back to the aid you opened, instead of the start of the walk.
    if (startAt >= 0) window.scrollTo({ top: stationTop(startAt) });

    let frame = 0;
    const render = () => {
      frame = 0;
      const vh = window.innerHeight;
      const narrow = window.innerWidth < 768;
      // p runs from -1 (intro) to N-1 (last aid): where you are along the path.
      const p = Math.min(N - 1, Math.max(-1, (window.scrollY - el.offsetTop) / (STEP_VH * vh) - 1));
      const spread = narrow ? 112 : Math.min(360, window.innerWidth * 0.23);

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const d = i - p; // > 0: ahead of you, < 0: passed
        const visible = d > -0.7 && d < 4.2;
        card.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const side = i % 2 === 0 ? -1 : 1;
        const fade = d < 0 ? Math.max(0, 1 + d / 0.45) : d > 2.6 ? Math.max(0, (4.2 - d) / 1.6) : 1;
        card.style.opacity = String(fade);
        card.style.transform =
          `translate3d(calc(-50% + ${side * spread}px), calc(-50% - ${narrow ? 90 : 70}px), ${-d * DEPTH}px)`;
        const near = Math.abs(d) < 0.5;
        // Every card you can see is clickable; the 3D order makes the nearest one win where they overlap.
        card.style.pointerEvents = d > -0.25 ? "auto" : "none";
        card.dataset.near = near ? "1" : "0";
      });

      // The garden slowly comes closer as you walk; the guide bobs a little with each step.
      if (bgRef.current) bgRef.current.style.transform = `scale(${1.04 + ((p + 1) / N) * 0.22})`;
      if (guideRef.current) guideRef.current.style.transform = `translate(-50%, ${Math.abs(Math.sin(p * Math.PI * 3)) * -5}px)`;

      const c = p < -0.5 ? -1 : Math.round(p);
      setCurrent((prev) => (prev === c ? prev : c));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(render); };
    render();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
    // startAt is only used once, when the walk opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTo = (i: number) => window.scrollTo({ top: stationTop(i), behavior: "smooth" });
  const st = current >= 0 ? STATIONS[current] : null;
  const topicIndex = (topic: TopicId) => STATIONS.findIndex((s) => s.topic === topic);

  return (
    <section ref={sectionRef} className="relative" style={{ height: `${(N + 1) * STEP_VH * 100 + 100}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-[#f3efe6]">
        {/* the world: a pale sculpted garden (generated image), the guide is the only strong colour */}
        <div ref={bgRef} aria-hidden className="absolute inset-0 origin-[50%_48%] will-change-transform">
          <Image src="/fr/walk/bg-home.webp" alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        {/* a soft warm wash keeps the room calm, so the guide and the frames stand out */}
        <div aria-hidden className="absolute inset-0 bg-[#f6efe2]/30" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_40%,rgba(246,239,226,0.6)_100%)]" />

        {/* framed aids along the path */}
        {/* the 3D layers let clicks through; only the cards themselves catch them */}
        <div className="pointer-events-none absolute inset-0" style={{ perspective: "1000px", perspectiveOrigin: "50% 42%" }}>
          <div className="pointer-events-none absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {STATIONS.map((s, i) => (
              <div key={s.id} ref={(el) => { cardRefs.current[i] = el; }}
                className="group absolute left-1/2 top-1/2 will-change-transform" style={{ visibility: "hidden" }}>
                <button type="button" tabIndex={-1} aria-hidden onClick={() => onOpen(s.id, i)}
                  className="block w-[128px] cursor-pointer border-[5px] border-[#8a5a34] bg-[#fbf7ee] p-[6px] shadow-[0_30px_60px_-18px_rgba(60,40,20,0.45),inset_0_0_0_1px_rgba(0,0,0,0.08)] transition-transform duration-300 hover:scale-[1.05] md:w-[210px] md:border-[8px] md:p-3">
                  <Image src={`/fr/walk/${s.id}.webp`} alt="" width={320} height={400} sizes="(max-width: 768px) 128px, 210px"
                    className="aspect-[4/5] w-full object-cover" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* the guide, walking ahead */}
        <div ref={guideRef} className="pointer-events-none absolute bottom-[27%] left-1/2 w-[96px] md:bottom-[19%] md:w-[140px]">
          {guide}
          <div aria-hidden className="mx-auto -mt-3 h-4 w-[70%] rounded-[50%] bg-[#6b5d43]/20 blur-[7px]" />
        </div>

        {/* the aid you're passing */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#f6f3ec] via-[#f6f3ec]/85 to-transparent px-5 pb-7 pt-20 text-center md:pb-10">
          {st ? (
            <div key={st.id} className="mx-auto max-w-[760px] [animation:fade-up_0.5s_ease-out_both]">
              <p className="text-[11px] font-semibold tracking-[3px] text-[#6b6455]">{t.welcome.topics[st.topic].toUpperCase()}</p>
              <h1 className="font-display mt-2 text-[30px] font-light uppercase leading-[1.02] tracking-[0.5px] text-ink md:text-[50px]">
                {t.aid[st.id].name}
              </h1>
              <p className="mx-auto mt-3 max-w-[460px] text-[14px] leading-snug text-[#5f5a4e] md:text-[15px]">{t.aid[st.id].short}</p>
              <div className="mt-4 flex items-center justify-center gap-5">
                <Tag by={AIDS[st.id].arrangedBy} />
                <button type="button" onClick={() => onOpen(st.id, current)}
                  className="border-b border-ink/60 pb-0.5 text-[12px] font-semibold tracking-[2.5px] text-ink transition hover:border-teal hover:text-teal">
                  {t.walk.discover.toUpperCase()}
                </button>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-[760px]">
              <p className="text-[11px] font-semibold tracking-[3px] text-[#6b6455]">{t.walk.kicker}</p>
              <h1 className="font-display mt-2 text-[38px] font-light uppercase leading-[0.98] tracking-[0.5px] md:text-[68px]">
                {t.walk.titleA}<br /><em className="font-display italic">{t.walk.titleB}</em>
              </h1>
              <p className="mt-4 text-[11px] font-semibold tracking-[2.5px] text-[#6b6455]">{t.walk.hint.toUpperCase()}</p>
            </div>
          )}
        </div>

        {/* header: back, and the Vitalis word mark */}
        <button type="button" onClick={onBack}
          className="absolute left-5 top-5 text-[11px] font-semibold tracking-[2.5px] text-ink/80 hover:text-ink md:left-10 md:top-7">
          {t.walk.back.toUpperCase()}
        </button>
        <p className="font-display pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 text-[22px] italic text-ink/85 md:top-6 md:text-[26px]">Vitalis</p>

        {/* topic rail: jump along the path */}
        <nav aria-label={t.walk.railLabel} className="absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-3 rounded-2xl bg-[#f6f3ec]/75 px-4 py-4 backdrop-blur-md md:flex">
          {TOPICS.filter((tp) => SUGGESTIONS[tp.id]).map((tp) => {
            const at = topicIndex(tp.id);
            const active = st?.topic === tp.id;
            return (
              <button key={tp.id} type="button" onClick={() => goTo(at)}
                className={`flex items-center gap-2.5 text-[10px] font-semibold tracking-[2px] transition ${active ? "text-ink" : "text-ink/40 hover:text-ink/80"}`}>
                {t.welcome.topics[tp.id].toUpperCase()}
                <span className={`h-px transition-all ${active ? "w-8 bg-ink" : "w-4 bg-ink/30"}`} />
              </button>
            );
          })}
        </nav>
        <span className="sr-only">{t.walk.srNote}</span>
      </div>
    </section>
  );
}
