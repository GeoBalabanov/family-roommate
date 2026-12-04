"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AIDS, COPY, SUGGESTIONS, type AidId, type TopicId } from "@/lib/content";
import { Tag } from "./AidBits";
import { GuideClip, SceneClip } from "./FamilyGuide";

/**
 * The Vitalis meeting presentation (Tuesday 8 December 2026), at /vitalis.
 * Arrow keys, space or a clicker move between scenes. Like a hihaho interactive video, the
 * "your turn" scene waits (the guide loops) until the room picks a situation, then branches.
 * The last scenes collect Vitalis' answers; "Copy answers" puts them on the clipboard.
 */

type Pick = TopicId | "medical";
type AidAnswer = "offers" | "not";

const SITE = "https://family-roommate.vercel.app";

const CHOICES: { id: Pick; label: string; say: string; icon: string }[] = [
  { id: "forgetting", label: "She forgets things", say: "My mother keeps forgetting her appointments.", icon: "🗓️" },
  { id: "medicine", label: "Medicine on time", say: "She doesn't take her medicine on time.", icon: "💊" },
  { id: "moving", label: "She gets lost", say: "She gets lost when she goes outside.", icon: "🧭" },
  { id: "night", label: "Restless nights", say: "She wanders around at night and can't sleep.", icon: "🌙" },
  { id: "contact", label: "I live far away", say: "I live far away and want to see her more.", icon: "📞" },
  { id: "calm", label: "Lonely days", say: "She feels lonely and restless during the day.", icon: "🧸" },
  { id: "medical", label: "A medicine question", say: "Can she take a sleeping pill with her painkillers?", icon: "❓" },
];

const REQUEST_OPTIONS = [
  "The resident's own care team",
  "The family's contact person (EVV)",
  "A central contact for care technology",
  "Something else: let's discuss",
];
const TEST_OPTIONS = [
  "Yes, we can help find families",
  "Maybe, we need to check first",
  "Not in December",
];

const ALL_AIDS = Object.keys(AIDS) as AidId[];

/* ---------- small animation helpers ---------- */

/** Rises into view after `d` seconds; every scene change replays it (scenes are keyed). */
function R({ d = 0, children, className = "", as: As = "div" }: { d?: number; children: React.ReactNode; className?: string; as?: "div" | "p" | "li" | "span" }) {
  return <As className={`[animation:rise_0.8s_cubic-bezier(.2,.7,.2,1)_both] ${className}`} style={{ animationDelay: `${d}s` }}>{children}</As>;
}

/** Types a sentence out letter by letter. */
function Typed({ text, d = 0, speed = 0.028 }: { text: string; d?: number; speed?: number }) {
  return (
    <span aria-label={text}>
      {text.split("").map((ch, i) => (
        <span key={i} aria-hidden className="[animation:letter_0.01s_linear_both]" style={{ animationDelay: `${d + i * speed}s` }}>{ch}</span>
      ))}
    </span>
  );
}

function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`text-[13px] font-bold tracking-[3px] md:text-[15px] ${light ? "text-teal-light" : "text-teal"}`}>{children}</p>;
}

function Title({ children, light = false, className = "" }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return <h1 className={`font-display mt-3 text-[38px] font-semibold leading-[1.02] tracking-[-1px] md:text-[64px] ${light ? "text-white" : "text-ink"} ${className}`}>{children}</h1>;
}

/* ---------- the scenes ---------- */

function SceneTitle() {
  return (
    <div className="relative flex h-full items-center overflow-hidden bg-gradient-to-br from-teal-dark via-teal to-[#2c8a83] px-8 md:px-20">
      <div aria-hidden className="absolute -right-24 -top-24 size-[520px] rounded-full bg-white/5 [animation:pop_1.4s_ease-out_both]" />
      <div aria-hidden className="absolute bottom-[-180px] right-[18%] size-[420px] rounded-full bg-gold/10 [animation:pop_1.6s_0.2s_ease-out_both]" />
      <div className="relative z-10 max-w-[760px]">
        <R d={0.1}><Kicker light>VITALIS × FONTYS ICT · TUESDAY 8 DECEMBER 2026</Kicker></R>
        <R d={0.3}><h1 className="font-display mt-5 text-[64px] font-semibold leading-[0.92] tracking-[-2px] text-white md:text-[120px]">Family<br /><em className="text-gold">Roommate</em></h1></R>
        <R d={0.6}><p className="mt-7 max-w-[560px] text-[20px] font-medium leading-snug text-white/85 md:text-[26px]">Helping families find the care aids that make her days easier.</p></R>
        <R d={0.9}><p className="mt-10 text-[13px] font-semibold tracking-[2px] text-white/60">PRESS → OR SPACE TO BEGIN</p></R>
      </div>
      <div className="absolute bottom-0 right-[4%] w-[44%] max-w-[420px] [animation:rise_1.1s_0.4s_cubic-bezier(.2,.7,.2,1)_both] md:right-[8%]">
        <GuideClip name="guide-wave" w={444} h={780} priority className="w-full" />
      </div>
    </div>
  );
}

function SceneHeard() {
  const items = [
    { big: "“Asking is the hard part.”", small: "In our interviews with residents and care workers, the request process was the biggest barrier to trying an aid." },
    { big: "“Not without my family.”", small: "All four residents we interviewed wanted family next to them when trying something new." },
    { big: "So we turned to the family.", small: "They visit, they notice what is getting hard, and they help her try new things. Family Roommate is made for them." },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-8 md:px-20">
      <R><Kicker>WHAT WE HEARD</Kicker></R>
      <R d={0.1}><Title>Good aids exist.<br />Getting to them is hard.</Title></R>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {items.map((it, i) => (
          <R key={i} d={0.4 + i * 0.35} className="rounded-[28px] bg-white p-7 shadow-[0_18px_40px_rgba(15,51,48,0.08)]">
            <p className="font-display text-[26px] font-semibold leading-tight text-teal-dark md:text-[30px]">{it.big}</p>
            <p className="mt-3 text-[16px] font-medium leading-relaxed text-muted md:text-[17px]">{it.small}</p>
          </R>
        ))}
      </div>
    </div>
  );
}

function SceneIdea() {
  const steps = [
    { n: "1", t: "Say what's hard", s: "Talk or type, in your own words." },
    { n: "2", t: "One question", s: "Does she still do most things on her own?" },
    { n: "3", t: "See what could help", s: "Aids that fit her stage, with a short demonstration." },
    { n: "4", t: "Ask the care team", s: "One tap. The care team checks if it fits." },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-8 md:px-20">
      <R><Kicker>THE IDEA</Kicker></R>
      <R d={0.1}><Title>A guide for the family,<br /><em className="text-teal">from worry to a trial.</em></Title></R>
      <ol className="relative mt-12 grid gap-6 md:grid-cols-4">
        <div aria-hidden className="absolute left-0 right-0 top-[26px] hidden h-[3px] origin-left bg-teal/20 [animation:grow_1.6s_0.4s_ease-out_both] md:block" />
        {steps.map((s, i) => (
          <R as="li" key={s.n} d={0.5 + i * 0.3} className="relative">
            <span className="relative z-10 flex size-[54px] items-center justify-center rounded-full bg-teal text-[22px] font-bold text-white shadow-[0_0_0_8px_var(--color-cream)]">{s.n}</span>
            <p className="mt-5 text-[22px] font-bold">{s.t}</p>
            <p className="mt-1.5 text-[16px] font-medium leading-snug text-muted">{s.s}</p>
          </R>
        ))}
      </ol>
      <R d={1.9}><p className="mt-12 max-w-[760px] text-[17px] font-medium text-muted">The resident always makes the final choice. The guide never gives medical advice.</p></R>
    </div>
  );
}

function SceneVideo() {
  return (
    <div className="flex h-full items-center gap-12 bg-ink px-8 md:px-20">
      <div className="hidden max-w-[360px] md:block">
        <R><Kicker light>THE CONCEPT IN 42 SECONDS</Kicker></R>
        <R d={0.1}><Title light>Meet Anna.</Title></R>
        <R d={0.3}><p className="mt-5 text-[18px] font-medium leading-relaxed text-white/75">Her mother keeps forgetting her appointments. Watch how Family Roommate helps her, from the first question to a request to the care team.</p></R>
      </div>
      <R d={0.2} className="mx-auto h-[78%] max-h-[760px]">
        <video src="/fr/concept-video.mp4" poster="/fr/concept-video-poster.jpg" controls playsInline preload="metadata"
          className="h-full rounded-[28px] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.5)]" />
      </R>
    </div>
  );
}

function AidCard({ id, i, open, onOpen }: { id: AidId; i: number; open: boolean; onOpen: () => void }) {
  const a = COPY.aid[id];
  return (
    <R d={0.9 + i * 0.25}>
      <button type="button" onClick={onOpen}
        className={`flex w-full items-center gap-4 rounded-[24px] bg-white p-3.5 text-left shadow-[0_12px_30px_rgba(15,51,48,0.08)] transition hover:-translate-y-0.5 ${open ? "ring-[3px] ring-teal" : ""}`}>
        <span className="relative size-[76px] shrink-0 overflow-hidden rounded-[18px]">
          <Image src={`/fr/walk/${id}.webp`} alt="" fill sizes="76px" className="object-cover" />
        </span>
        <span className="min-w-0">
          <span className="font-display block text-[21px] font-semibold leading-tight">{a.name}</span>
          <span className="mt-1 block text-[14px] font-medium leading-snug text-muted">{a.short}</span>
          <span className="mt-2 block"><Tag by={AIDS[id].arrangedBy} /></span>
        </span>
      </button>
    </R>
  );
}

function SceneYourTurn({ pick, setPick }: { pick: Pick | null; setPick: (p: Pick | null) => void }) {
  const [open, setOpen] = useState<AidId | null>(null);
  const choose = (p: Pick | null) => { setOpen(null); setPick(p); };

  // Waiting: the guide loops until the room picks, like a hihaho decision point.
  if (!pick) {
    return (
      <div className="flex h-full items-center gap-10 px-8 md:px-20">
        <div className="hidden w-[300px] shrink-0 lg:block [animation:rise_1s_cubic-bezier(.2,.7,.2,1)_both]">
          <GuideClip name="guide-wave" w={444} h={780} className="w-full" />
        </div>
        <div className="flex-1">
          <R><Kicker>YOUR TURN · YOU ARE ANNA</Kicker></R>
          <R d={0.1}><Title>What&apos;s hard for your<br /><em className="text-teal">mother</em> right now?</Title></R>
          <R d={0.3}><p className="mt-4 text-[18px] font-medium text-muted">Pick one, and the guide answers live, with the real content of the prototype.</p></R>
          <div className="mt-9 grid grid-cols-2 gap-3.5 md:grid-cols-4">
            {CHOICES.map((c, i) => (
              <R key={c.id} d={0.5 + i * 0.09}>
                <button type="button" onClick={() => choose(c.id)}
                  className={`group flex h-full w-full flex-col items-start gap-3 rounded-[24px] p-5 text-left shadow-[0_10px_24px_rgba(15,51,48,0.07)] transition hover:-translate-y-1 hover:shadow-[0_18px_34px_rgba(15,51,48,0.14)] ${c.id === "medical" ? "bg-[#fde9e3]" : "bg-white"}`}>
                  <span className="text-[30px] transition group-hover:scale-110">{c.icon}</span>
                  <span className="text-[18px] font-bold leading-tight">{c.label}</span>
                </button>
              </R>
            ))}
          </div>
          <p className="mt-7 flex items-center gap-2.5 text-[13px] font-semibold tracking-[2px] text-teal">
            <span className="size-2.5 rounded-full bg-coral [animation:pulse-ring_1.2s_ease-in-out_infinite_alternate]" /> THE GUIDE IS WAITING FOR YOUR CHOICE
          </p>
        </div>
      </div>
    );
  }

  const choice = CHOICES.find((c) => c.id === pick)!;
  const medical = pick === "medical";
  const aids = medical ? [] : (SUGGESTIONS[pick as TopicId] ?? []).slice(0, 3);
  const shown = open;

  return (
    <div key={pick} className="flex h-full gap-8 px-8 py-10 md:px-20">
      <div className="flex w-full flex-col justify-center lg:w-[52%]">
        {/* what Anna said, typed out like speech turning into text */}
        <R className="self-end rounded-[22px] rounded-br-md bg-teal px-5 py-3.5 text-[18px] font-semibold text-white md:text-[20px]">
          <Typed text={choice.say} />
        </R>
        <div className="mt-6 flex items-end gap-4">
          <div className="w-[110px] shrink-0 [animation:rise_0.9s_0.6s_cubic-bezier(.2,.7,.2,1)_both]">
            <Image src={medical ? "/fr/guide-shrug.png" : "/fr/guide-point.png"} alt="" width={medical ? 549 : 429} height={1000} className="h-auto w-full" />
          </div>
          <R d={0.8} className="mb-6 rounded-[22px] rounded-bl-md bg-white px-5 py-4 text-[17px] font-medium leading-snug shadow-[0_12px_30px_rgba(15,51,48,0.08)] md:text-[19px]">
            {medical
              ? <>I&apos;d rather not guess on this one. Questions about medicine go to <b>a nurse from her care team</b>: they know her situation.</>
              : <>Here are {aids.length} ideas. <b>Tap one</b> to see how it works. The care team always checks if it really fits.</>}
          </R>
        </div>
        {medical ? (
          <R d={1.2} className="mt-2 max-w-[460px] rounded-[24px] bg-mint p-6">
            <p className="text-[13px] font-bold tracking-[2px] text-teal">SAFE BY DESIGN</p>
            <p className="mt-2 text-[16px] font-medium leading-relaxed text-ink">A medical word in a question sends it to the care team. The guide only shares information checked by Vitalis, and never advice about her care.</p>
          </R>
        ) : (
          <div className="grid gap-3">
            {aids.map((id, i) => <AidCard key={id} id={id} i={i} open={shown === id} onOpen={() => setOpen(id)} />)}
          </div>
        )}
        <R d={1.8} className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={() => choose(null)} className="rounded-full border-2 border-teal px-5 py-2.5 text-[15px] font-bold text-teal transition hover:bg-teal hover:text-white">↺ Try another situation</button>
        </R>
      </div>
      {/* the opened aid */}
      <div className="hidden flex-1 items-center lg:flex">
        {shown ? (
          <div key={shown} className="w-full overflow-hidden rounded-[32px] bg-white shadow-[0_24px_60px_rgba(15,51,48,0.14)] [animation:pop_0.6s_cubic-bezier(.2,.7,.2,1)_both]">
            <div className="relative aspect-[16/10]">
              {shown === "tessa"
                ? <SceneClip name="tessa-loop" sizes="640px" />
                : <Image src={`/fr/walk/${shown}.webp`} alt="" fill sizes="640px" className="object-cover" />}
            </div>
            <div className="p-7">
              <Tag by={AIDS[shown].arrangedBy} />
              <p className="font-display mt-3 text-[32px] font-semibold leading-tight">{COPY.aid[shown].name}</p>
              <p className="mt-2 text-[16px] font-medium leading-relaxed text-muted">{COPY.aid[shown].what}</p>
            </div>
          </div>
        ) : !medical ? (
          <R d={1.4} className="w-full rounded-[32px] border-2 border-dashed border-teal/25 p-10 text-center text-[17px] font-semibold text-teal/70">
            ← Tap an aid to open it here
          </R>
        ) : (
          <div className="w-full [animation:pop_0.8s_1s_ease-out_both]">
            <div className="rounded-[32px] bg-gradient-to-br from-teal to-teal-dark p-9 text-white">
              <p className="text-[13px] font-bold tracking-[2px] text-teal-light">WHAT THE FAMILY SEES NEXT</p>
              <p className="font-display mt-3 text-[34px] font-semibold leading-tight">Contact the care team</p>
              <p className="mt-3 text-[17px] text-white/80">Their question goes to the people who know her, instead of a guess from a website.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SceneWalk() {
  return (
    <div className="flex h-full flex-col px-6 pt-6 md:px-12">
      <div className="flex items-end justify-between gap-6">
        <div>
          <R><Kicker>THE WALK · EVERY AID IN HER HOME</Kicker></R>
          <R d={0.1}><p className="font-display mt-2 text-[28px] font-semibold leading-tight md:text-[38px]">Not sure what you&apos;re looking for? <em className="text-teal">Walk with her.</em></p></R>
        </div>
        <R d={0.3} className="hidden max-w-[300px] text-[14px] font-medium leading-snug text-muted md:block">Scroll inside to walk through her home. Click an aid in the room to open it. Inspired by Cartier&apos;s “Into the Wild” page.</R>
      </div>
      <R d={0.35} className="mt-4 min-h-0 flex-1 overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(15,51,48,0.18)]">
        <iframe src="/?to=walk&test=0&embed=1" title="The walk through every aid" className="block size-full border-0" />
      </R>
    </div>
  );
}

function SceneTrust() {
  const tiles = [
    { icon: "🩺", t: "Never medical advice", s: "Medicine questions always go to the care team." },
    { icon: "🏷️", t: "Honest about every aid", s: "Each aid shows its source and who arranges it. Aids Vitalis has not confirmed say “Ask the care team”." },
    { icon: "🔒", t: "Nothing about her is stored", s: "No names, phone numbers or messages are kept. Only the care team would see a request." },
    { icon: "👵", t: "She makes the choice", s: "“Watch it together on your next visit”: the resident decides, not the family." },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-8 md:px-20">
      <R><Kicker>BUILT ON TRUST</Kicker></R>
      <R d={0.1}><Title>Made for care,<br /><em className="text-teal">not for clicks.</em></Title></R>
      <div className="mt-10 grid gap-4 md:grid-cols-4">
        {tiles.map((t, i) => (
          <R key={t.t} d={0.4 + i * 0.2} className="rounded-[26px] bg-white p-6 shadow-[0_14px_34px_rgba(15,51,48,0.07)]">
            <span className="text-[34px]">{t.icon}</span>
            <p className="mt-3 text-[19px] font-bold leading-tight">{t.t}</p>
            <p className="mt-2 text-[15px] font-medium leading-relaxed text-muted">{t.s}</p>
          </R>
        ))}
      </div>
    </div>
  );
}

function SceneTryIt() {
  return (
    <div className="flex h-full items-center gap-14 bg-gradient-to-br from-teal-dark to-teal px-8 md:px-20">
      <div className="flex-1">
        <R><Kicker light>IT IS LIVE</Kicker></R>
        <R d={0.1}><Title light>Try it on your<br /><em className="text-gold">own phone.</em></Title></R>
        <R d={0.3}><p className="mt-6 text-[19px] font-medium text-white/80">Scan the code, tell the guide what&apos;s hard, and see what it suggests. Speaking works best in Chrome.</p></R>
        <R d={0.5}><a href={SITE} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-full bg-white px-7 py-3.5 text-[17px] font-bold text-teal-dark transition hover:scale-[1.03]">family-roommate.vercel.app ↗</a></R>
      </div>
      <R d={0.4} className="rounded-[32px] bg-white p-6 shadow-[0_30px_70px_rgba(0,0,0,0.3)] [animation:pop_0.9s_0.4s_cubic-bezier(.2,.7,.2,1)_both]">
        <Image src="/fr/present/qr-site.png" alt={`QR code for ${SITE}`} width={300} height={300} unoptimized className="size-[220px] md:size-[300px]" />
      </R>
    </div>
  );
}

function SceneProgress() {
  const steps = [
    { t: "Research", s: "Interviews with residents and care workers", done: true },
    { t: "Figma prototype", s: "Eight screens, from question to request", done: true },
    { t: "Concept video", s: "The idea in 42 seconds", done: true },
    { t: "Expert review", s: "Stan (teacher) reviewed the design", done: true },
    { t: "Live website", s: "Lighthouse 93 on phone, 100 on desktop, accessibility 100", done: true },
    { t: "Test round 1", s: "With family members, 14–18 December", done: false },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-8 md:px-20">
      <R><Kicker>WHERE WE ARE</Kicker></R>
      <R d={0.1}><Title>From interviews to a<br /><em className="text-teal">working website.</em></Title></R>
      <ol className="mt-10 grid gap-3 md:grid-cols-6">
        {steps.map((s, i) => (
          <R as="li" key={s.t} d={0.4 + i * 0.22}
            className={`rounded-[24px] p-5 ${s.done ? "bg-white shadow-[0_12px_30px_rgba(15,51,48,0.07)]" : "border-2 border-dashed border-coral/60 bg-[#fff4ef]"}`}>
            <span className={`flex size-9 items-center justify-center rounded-full text-[16px] font-bold ${s.done ? "bg-teal text-white" : "bg-coral text-white"}`}>{s.done ? "✓" : "→"}</span>
            <p className="mt-4 text-[18px] font-bold leading-tight">{s.t}</p>
            <p className="mt-1.5 text-[14px] font-medium leading-snug text-muted">{s.s}</p>
          </R>
        ))}
      </ol>
    </div>
  );
}

function SceneAids({ answers, setAnswer }: { answers: Partial<Record<AidId, AidAnswer>>; setAnswer: (id: AidId) => void }) {
  const offers = ALL_AIDS.filter((id) => answers[id] === "offers").length;
  const not = ALL_AIDS.filter((id) => answers[id] === "not").length;
  return (
    <div className="flex h-full flex-col justify-center px-8 py-8 md:px-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <R><Kicker>QUESTION 1 FOR VITALIS</Kicker></R>
          <R d={0.1}><Title className="md:text-[52px]!">Which of these does<br /><em className="text-teal">Vitalis offer?</em></Title></R>
        </div>
        <R d={0.3} className="max-w-[360px] text-[15px] font-medium leading-relaxed text-muted">
          Tap once for <b className="text-teal">offered</b>, twice for <b className="text-coral">not offered</b>. 15 of these come from the Vilans Hulpmiddelenwijzer, not from Vitalis.
          <span className="mt-2 block font-bold text-ink">{offers} offered · {not} not offered · {ALL_AIDS.length - offers - not} open</span>
        </R>
      </div>
      <div className="mt-7 grid grid-cols-3 gap-2.5 md:grid-cols-6">
        {ALL_AIDS.map((id, i) => {
          const a = answers[id];
          return (
            <R key={id} d={0.3 + i * 0.04}>
              <button type="button" onClick={() => setAnswer(id)} aria-pressed={!!a}
                className={`relative block w-full overflow-hidden rounded-[18px] bg-white text-left shadow-[0_8px_20px_rgba(15,51,48,0.07)] transition hover:-translate-y-0.5 ${a === "offers" ? "ring-[3px] ring-teal" : a === "not" ? "opacity-45 ring-[3px] ring-coral" : ""}`}>
                <span className="relative block aspect-[16/10]">
                  <Image src={`/fr/walk/${id}.webp`} alt="" fill sizes="200px" className="object-cover" />
                  {a && (
                    <span className={`absolute right-2 top-2 flex size-8 items-center justify-center rounded-full text-[16px] font-bold text-white [animation:pop_0.35s_ease-out_both] ${a === "offers" ? "bg-teal" : "bg-coral"}`}>
                      {a === "offers" ? "✓" : "✕"}
                    </span>
                  )}
                </span>
                <span className="block px-3 py-2 text-[13px] font-bold leading-tight">{COPY.aid[id].name}</span>
              </button>
            </R>
          );
        })}
      </div>
    </div>
  );
}

function Options({ options, value, onPick, d }: { options: string[]; value: string | null; onPick: (v: string) => void; d: number }) {
  return (
    <div className="mt-5 grid gap-2.5">
      {options.map((o, i) => (
        <R key={o} d={d + i * 0.1}>
          <button type="button" onClick={() => onPick(o)} aria-pressed={value === o}
            className={`flex w-full items-center gap-3 rounded-[20px] px-5 py-4 text-left text-[17px] font-semibold transition ${value === o ? "bg-teal text-white" : "bg-white hover:bg-mint"}`}>
            <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${value === o ? "border-white bg-white text-[13px] text-teal" : "border-teal/40"}`}>{value === o ? "✓" : ""}</span>
            {o}
          </button>
        </R>
      ))}
    </div>
  );
}

function SceneRequests({ request, setRequest, testing, setTesting }: {
  request: string | null; setRequest: (v: string) => void; testing: string | null; setTesting: (v: string) => void;
}) {
  return (
    <div className="flex h-full flex-col justify-center px-8 md:px-20">
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <R><Kicker>QUESTION 2 FOR VITALIS</Kicker></R>
          <R d={0.1}><p className="font-display mt-3 text-[34px] font-semibold leading-tight md:text-[42px]">When a family asks to try an aid, <em className="text-teal">who should get it?</em></p></R>
          <Options options={REQUEST_OPTIONS} value={request} onPick={setRequest} d={0.4} />
        </div>
        <div>
          <R d={0.2}><Kicker>QUESTION 3 FOR VITALIS</Kicker></R>
          <R d={0.3}><p className="font-display mt-3 text-[34px] font-semibold leading-tight md:text-[42px]">Can we test with <em className="text-teal">five families</em>, 14–18 December?</p></R>
          <Options options={TEST_OPTIONS} value={testing} onPick={setTesting} d={0.6} />
          <R d={1.0}><p className="mt-5 text-[15px] font-medium leading-relaxed text-muted">We measure whether they can explain an aid within a minute, ask for it in three steps or fewer, and whether the resident still feels she can choose.</p></R>
        </div>
      </div>
    </div>
  );
}

function summaryText(answers: Partial<Record<AidId, AidAnswer>>, request: string | null, testing: string | null) {
  const names = (k: AidAnswer) => ALL_AIDS.filter((id) => answers[id] === k).map((id) => COPY.aid[id].name);
  const open = ALL_AIDS.filter((id) => !answers[id]).map((id) => COPY.aid[id].name);
  return [
    "Vitalis meeting · 8 December 2026 · Family Roommate",
    "",
    `Vitalis offers: ${names("offers").join(", ") || "-"}`,
    `Not offered: ${names("not").join(", ") || "-"}`,
    `Still open: ${open.join(", ") || "-"}`,
    `Requests should go to: ${request ?? "-"}`,
    `Testing 14-18 December: ${testing ?? "-"}`,
  ].join("\n");
}

function SceneThanks({ answers, request, testing }: { answers: Partial<Record<AidId, AidAnswer>>; request: string | null; testing: string | null }) {
  const [copied, setCopied] = useState(false);
  const offered = ALL_AIDS.filter((id) => answers[id] === "offers");
  const copy = async () => {
    await navigator.clipboard.writeText(summaryText(answers, request, testing));
    setCopied(true);
  };
  return (
    <div className="relative flex h-full items-center overflow-hidden bg-gradient-to-br from-teal-dark via-teal to-[#2c8a83] px-8 md:px-20">
      <div className="relative z-10 max-w-[720px] flex-1">
        <R><Kicker light>THANK YOU</Kicker></R>
        <R d={0.1}><Title light>What we take<br /><em className="text-gold">home today.</em></Title></R>
        <R d={0.4} className="mt-8 grid gap-3 text-[17px] font-medium text-white/90">
          <p><b className="text-white">Aids Vitalis offers:</b> {offered.length ? offered.map((id) => COPY.aid[id].name).join(", ") : "not answered yet"}</p>
          <p><b className="text-white">Requests go to:</b> {request ?? "not answered yet"}</p>
          <p><b className="text-white">Testing in December:</b> {testing ?? "not answered yet"}</p>
        </R>
        <R d={0.7} className="mt-9 flex flex-wrap gap-3">
          <button type="button" onClick={copy} className="rounded-full bg-white px-6 py-3 text-[16px] font-bold text-teal-dark transition hover:scale-[1.03]">
            {copied ? "✓ Copied" : "Copy answers"}
          </button>
          <span className="self-center text-[15px] font-semibold text-white/70">Questions? Let&apos;s talk.</span>
        </R>
      </div>
      <div className="absolute bottom-0 right-[6%] hidden w-[34%] max-w-[380px] [animation:rise_1.1s_0.3s_cubic-bezier(.2,.7,.2,1)_both] md:block">
        <GuideClip name="guide-celebrate" w={406} h={866} className="w-full" />
      </div>
    </div>
  );
}

/* ---------- the deck ---------- */

const SCENES = ["Title", "What we heard", "The idea", "Concept video", "Your turn", "The walk", "Trust", "Try it", "Where we are", "Which aids", "Requests & tests", "Thank you"] as const;
const DARK = new Set([0, 3, 7, 11]);

export default function Presentation() {
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState(1);
  const [pick, setPick] = useState<Pick | null>(null);
  const [answers, setAnswers] = useState<Partial<Record<AidId, AidAnswer>>>({});
  const [request, setRequest] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);

  const go = useCallback((to: number) => {
    const next = Math.max(0, Math.min(SCENES.length - 1, to));
    setDir(next >= at ? 1 : -1);
    setAt(next);
  }, [at]);

  // Arrow keys, space and presentation clickers (PageUp/PageDown) move between scenes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "VIDEO" || el.tagName === "INPUT") return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(at + 1); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(at - 1); }
      if (e.key === "f") void document.documentElement.requestFullscreen?.();
    };
    // The embedded walk forwards its arrow keys here.
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.deck === "next") go(at + 1);
      if (e.data?.deck === "prev") go(at - 1);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("message", onMessage);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("message", onMessage); };
  }, [at, go]);

  const cycle = (id: AidId) => setAnswers((a) => {
    const next: AidAnswer | undefined = !a[id] ? "offers" : a[id] === "offers" ? "not" : undefined;
    const copy = { ...a };
    if (next) copy[id] = next; else delete copy[id];
    return copy;
  });

  const scene = (() => {
    switch (at) {
      case 0: return <SceneTitle />;
      case 1: return <SceneHeard />;
      case 2: return <SceneIdea />;
      case 3: return <SceneVideo />;
      case 4: return <SceneYourTurn pick={pick} setPick={setPick} />;
      case 5: return <SceneWalk />;
      case 6: return <SceneTrust />;
      case 7: return <SceneTryIt />;
      case 8: return <SceneProgress />;
      case 9: return <SceneAids answers={answers} setAnswer={cycle} />;
      case 10: return <SceneRequests request={request} setRequest={setRequest} testing={testing} setTesting={setTesting} />;
      default: return <SceneThanks answers={answers} request={request} testing={testing} />;
    }
  })();
  const dark = DARK.has(at);

  return (
    <div className="fixed inset-0 overflow-hidden bg-cream">
      <main key={at} className={`h-full [&>div]:pb-16 ${dir > 0 ? "[animation:scene-in_0.7s_cubic-bezier(.2,.7,.2,1)_both]" : "[animation:scene-back_0.7s_cubic-bezier(.2,.7,.2,1)_both]"}`}>
        {scene}
      </main>

      {/* controls: progress you can click, scene name, back / next, full screen */}
      <nav aria-label="Presentation" className={`absolute inset-x-0 bottom-0 flex h-16 items-center gap-5 px-6 md:px-10 ${dark ? "text-white" : "text-ink"}`}>
        <span className="font-display text-[18px] font-semibold italic">Vitalis</span>
        <div className="flex flex-1 gap-1.5">
          {SCENES.map((s, i) => (
            <button key={s} type="button" onClick={() => go(i)} aria-label={s} aria-current={i === at ? "step" : undefined}
              className={`h-1.5 flex-1 rounded-full transition-all ${i === at ? (dark ? "bg-white" : "bg-teal") : i < at ? (dark ? "bg-white/50" : "bg-teal/45") : (dark ? "bg-white/20" : "bg-ink/10")}`} />
          ))}
        </div>
        <span className="hidden w-[150px] text-right text-[13px] font-semibold opacity-70 md:block">{at + 1} / {SCENES.length} · {SCENES[at]}</span>
        <button type="button" onClick={() => go(at - 1)} aria-label="Previous" disabled={at === 0}
          className={`flex size-10 items-center justify-center rounded-full text-[18px] transition disabled:opacity-25 ${dark ? "bg-white/15 hover:bg-white/25" : "bg-ink/5 hover:bg-ink/10"}`}>←</button>
        <button type="button" onClick={() => go(at + 1)} aria-label="Next" disabled={at === SCENES.length - 1}
          className={`flex size-10 items-center justify-center rounded-full text-[18px] transition disabled:opacity-25 ${dark ? "bg-white text-teal-dark" : "bg-teal text-white"}`}>→</button>
        <button type="button" onClick={() => void document.documentElement.requestFullscreen?.()} aria-label="Full screen"
          className="hidden text-[13px] font-semibold opacity-60 hover:opacity-100 md:block">⛶ F</button>
      </nav>
    </div>
  );
}
