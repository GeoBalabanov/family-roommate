"use client";

import { useEffect, useRef, useState } from "react";
import { AIDS, COPY, SUGGESTIONS, TOPICS, type AidId, type TopicId } from "@/lib/content";
import Image from "next/image";
import { Tag } from "./AidBits";

/**
 * "A walk through what could help" — inspired by Cartier's Into the Wild landing page (Stan's tip).
 * Stan's second tip: the aids should be part of the room, not pictures on top of it.
 * So the walk goes through her home (five generated rooms), and every aid is an object in a room:
 * the plush seal on the armchair, the laptop on the shelf. Scrolling moves the camera from object to object.
 */

type RoomId = "living" | "kitchen" | "hall" | "bedroom" | "study";
const ROOMS: RoomId[] = ["living", "kitchen", "hall", "bedroom", "study"];
const ROOM_RATIO = 1.5; // the room images are 1536×1024

/** One station per aid, in walking order: room, and where the object is in that room's image (0–1). */
const PLACES: { id: AidId; room: RoomId; x: number; y: number }[] = [
  { id: "tessa", room: "living", x: 0.115, y: 0.44 },
  { id: "calendar", room: "living", x: 0.43, y: 0.17 },
  { id: "robotPet", room: "living", x: 0.635, y: 0.54 },
  { id: "memoryApps", room: "living", x: 0.91, y: 0.52 },
  { id: "medido", room: "kitchen", x: 0.12, y: 0.45 },
  { id: "remoteDispenser", room: "kitchen", x: 0.45, y: 0.48 },
  { id: "medicineApp", room: "kitchen", x: 0.59, y: 0.57 },
  { id: "keyFinder", room: "kitchen", x: 0.935, y: 0.37 },
  { id: "gps", room: "hall", x: 0.11, y: 0.67 },
  { id: "alarm", room: "hall", x: 0.34, y: 0.29 },
  { id: "keySafe", room: "hall", x: 0.805, y: 0.32 },
  { id: "motionAlarm", room: "bedroom", x: 0.295, y: 0.73 },
  { id: "lifestyle", room: "bedroom", x: 0.84, y: 0.055 },
  { id: "carePlatform", room: "study", x: 0.08, y: 0.36 },
  { id: "videoCall", room: "study", x: 0.39, y: 0.4 },
  { id: "oneButtonVideo", room: "study", x: 0.645, y: 0.43 },
  { id: "dementiaTablet", room: "study", x: 0.74, y: 0.19 },
  { id: "seniorPhone", room: "study", x: 0.91, y: 0.66 },
];

/** The topic each aid belongs to: the first topic that suggests it. */
const TOPIC_OF: Partial<Record<AidId, TopicId>> = {};
for (const tp of TOPICS) for (const id of SUGGESTIONS[tp.id] ?? []) TOPIC_OF[id] ??= tp.id;

const STATIONS = PLACES.map((p) => ({ ...p, topic: TOPIC_OF[p.id] as TopicId }));
const N = STATIONS.length;
const STEP_VH = 0.75;          // scroll distance per station, in viewport heights

type Cam = { x: number; y: number; s: number };
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const ease = (f: number) => f * f * (3 - 2 * f);

export default function AidWalk({ guide, startAt, onOpen, onBack }: {
  guide: React.ReactNode;
  startAt: number;
  onOpen: (id: AidId, station: number) => void;
  onBack: () => void;
}) {
  const t = COPY;
  const sectionRef = useRef<HTMLElement>(null);
  const roomRefs = useRef<(HTMLDivElement | null)[]>([]);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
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
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const narrow = vw < 768;
      // The room image covers the screen; the camera zooms in and keeps the object above the caption.
      const W = Math.max(vw, vh * ROOM_RATIO);
      const H = W / ROOM_RATIO;
      const zoom = narrow ? 1.3 : 1.75;
      const cy = narrow ? 0.36 : 0.4;
      const place = (layer: HTMLDivElement, cam: Cam, opacity: number) => {
        const tx = Math.min(0, Math.max(vw - cam.s * W, vw / 2 - cam.s * cam.x * W));
        const ty = Math.min(0, Math.max(vh - cam.s * H, cy * vh - cam.s * cam.y * H));
        layer.style.width = `${W}px`;
        layer.style.height = `${H}px`;
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${cam.s})`;
        layer.style.opacity = String(opacity);
        layer.style.visibility = opacity > 0.01 ? "visible" : "hidden";
        layer.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
      };
      const camAt = (i: number): Cam => ({ x: STATIONS[i].x, y: STATIONS[i].y, s: zoom });

      // p runs from -1 (intro) to N-1 (last aid): where you are along the walk.
      const p = Math.min(N - 1, Math.max(-1, (window.scrollY - el.offsetTop) / (STEP_VH * vh) - 1));
      const shown = new Map<RoomId, [Cam, number]>();
      if (p < 0) {
        // Intro: the whole living room, then the camera moves in to the first aid.
        const f = ease(p + 1), a = camAt(0);
        shown.set(STATIONS[0].room, [{ x: lerp(0.5, a.x, f), y: lerp(0.5, a.y, f), s: lerp(1, a.s, f) }, 1]);
      } else {
        const i = Math.floor(p), f = ease(p - i), a = camAt(i);
        const j = Math.min(N - 1, i + 1), b = camAt(j);
        if (STATIONS[i].room === STATIONS[j].room) {
          shown.set(STATIONS[i].room, [{ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), s: a.s }, 1]);
        } else {
          // Into the next room: walk on into this one while the next one comes into view.
          shown.set(STATIONS[i].room, [{ ...a, s: a.s * (1 + 0.5 * f) }, 1 - f]);
          shown.set(STATIONS[j].room, [{ ...b, s: b.s * (0.85 + 0.15 * f) }, f]);
        }
      }
      ROOMS.forEach((r, k) => {
        const layer = roomRefs.current[k];
        if (!layer) return;
        const v = shown.get(r);
        if (v) place(layer, v[0], v[1]); else { layer.style.opacity = "0"; layer.style.visibility = "hidden"; }
      });

      const c = p < -0.5 ? -1 : Math.round(p);
      markerRefs.current.forEach((m, i) => { if (m) m.dataset.near = i === c ? "1" : "0"; });
      if (guideRef.current) guideRef.current.style.transform = `translate(-50%, ${Math.abs(Math.sin(p * Math.PI * 3)) * -5}px)`;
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
  const roomIndex = (room: RoomId) => STATIONS.findIndex((s) => s.room === room);

  return (
    <section ref={sectionRef} className="relative" style={{ height: `${(N + 1) * STEP_VH * 100 + 100}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-[#f3efe6]">
        {/* her home: one layer per room, moved and zoomed by the camera; the aids are objects in the rooms */}
        {ROOMS.map((r, k) => (
          <div key={r} ref={(el) => { roomRefs.current[k] = el; }} aria-hidden
            className="absolute left-0 top-0 origin-top-left will-change-transform" style={{ visibility: k === 0 ? "visible" : "hidden" }}>
            <Image src={`/fr/walk/room-${r}.webp`} alt="" fill priority={k === 0} sizes="(max-width: 768px) 200vw, 100vw" className="object-cover" />
            {STATIONS.map((s, i) => s.room !== r ? null : (
              <button key={s.id} type="button" tabIndex={-1} onClick={() => onOpen(s.id, i)}
                ref={(el) => { markerRefs.current[i] = el; }} data-near="0"
                className="group absolute flex size-[26px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center md:size-[22px]"
                style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}>
                <span className="absolute inset-0 rounded-full bg-white/70 animate-ping group-data-[near=0]:opacity-0" />
                <span className="relative size-[9px] rounded-full bg-white shadow-[0_0_0_2px_rgba(31,107,101,0.9),0_2px_8px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-150 group-data-[near=1]:scale-125 md:size-[8px]" />
              </button>
            ))}
          </div>
        ))}
        {/* a soft warm wash at the edges keeps the eye on the aid in the middle */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_35%,rgba(246,239,226,0.55)_100%)]" />

        {/* the guide, walking ahead */}
        <div ref={guideRef} className="pointer-events-none absolute bottom-[27%] left-1/2 w-[96px] md:bottom-[19%] md:w-[140px]">
          {guide}
          <div aria-hidden className="mx-auto -mt-3 h-4 w-[70%] rounded-[50%] bg-[#6b5d43]/20 blur-[7px]" />
        </div>

        {/* the aid you're passing */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#f6f3ec] via-[#f6f3ec]/85 to-transparent px-5 pb-7 pt-20 text-center md:pb-10">
          {st ? (
            <div key={st.id} className="mx-auto max-w-[760px] [animation:fade-up_0.5s_ease-out_both]">
              <p className="text-[11px] font-semibold tracking-[3px] text-[#6b6455]">{t.walk.rooms[st.room].toUpperCase()} · {t.welcome.topics[st.topic].toUpperCase()}</p>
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
        <nav aria-label={t.walk.railLabel} className="absolute right-6 top-20 hidden items-center gap-5 rounded-full bg-[#f6f3ec]/75 px-5 py-2.5 backdrop-blur-md md:flex">
          {ROOMS.map((r) => {
            const at = roomIndex(r);
            const active = st?.room === r;
            return (
              <button key={r} type="button" onClick={() => goTo(at)}
                className={`flex items-center gap-2.5 text-[10px] font-semibold tracking-[2px] transition ${active ? "text-ink" : "text-ink/40 hover:text-ink/80"}`}>
                {t.walk.rooms[r].toUpperCase()}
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
