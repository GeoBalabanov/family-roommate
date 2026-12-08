"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AIDS, COPY, SUGGESTIONS, TOPICS, detectTopic, isMedicalQuestion, rankAids,
  type AidId, type TopicId,
} from "@/lib/content";
import { AidIcon, Tag } from "./AidBits";
import AidWalk from "./AidWalk";
import { saveSession, type TestSession } from "@/lib/testlog";

type Screen = "walk" | "welcome" | "listening" | "question" | "results" | "detail" | "ask" | "sent" | "notsure" | "noaid";

/* ---------- small building blocks ---------- */

function Svg({ src, className = "", alt = "", style }: { src: string; className?: string; alt?: string; style?: React.CSSProperties }) {
  // Decorative and icon SVGs from the Figma file; tiny files, so no optimisation needed.
  return <Image src={src} alt={alt} width={64} height={64} unoptimized className={className} style={style} aria-hidden={alt ? undefined : true} />;
}

/** Confetti positions on the "sent" stage, from the Figma frame (x, y as % of the 560×740 stage). */
const CONFETTI: [string, string, string, number][] = [
  ["confetti-1", "12.5%", "19%", 18], ["confetti-2", "84%", "16%", 12], ["confetti-3", "78.5%", "51%", 20],
  ["confetti-4", "14%", "62%", 12], ["confetti-5", "21%", "12%", 10], ["confetti-6", "89%", "76%", 10], ["confetti-7", "46%", "8%", 14],
];

function Guide({ src, w, h, className = "", priority = false }: { src: string; w: number; h: number; className?: string; priority?: boolean }) {
  return <Image src={src} alt="" width={w} height={h} priority={priority} className={`h-auto select-none ${className}`} sizes="(max-width: 768px) 40vw, 300px" />;
}

/* ---------- animated clips (Kling) ---------- */

type Playback = "server" | "still" | "mov" | "webm";

function subscribeMotion(cb: () => void) {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

/** How clips play here: not at all with reduced motion; transparent clips need HEVC-alpha (.mov) on
 *  Safari/iOS (WebKit ignores the alpha in WebM) and VP9-alpha (.webm) everywhere else. */
function playback(): Playback {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "still";
  return /Apple/.test(navigator.vendor) ? "mov" : "webm";
}

function usePlayback() {
  return useSyncExternalStore(subscribeMotion, playback, () => "server" as Playback);
}

/** The guide as a looping transparent clip, with its first frame as the still/poster. */
export function GuideClip({ name, w, h, className = "", priority = false }: { name: string; w: number; h: number; className?: string; priority?: boolean }) {
  const mode = usePlayback();
  const poster = `/fr/${name}-poster.webp`;
  if (mode === "server" || mode === "still") {
    return <Image src={poster} alt="" width={w} height={h} priority={priority} unoptimized className={`h-auto select-none ${className}`} />;
  }
  return (
    <video key={mode} src={`/fr/${name}.${mode}`} poster={poster} width={w} height={h}
      autoPlay muted loop playsInline preload="auto" aria-hidden
      className={`h-auto select-none ${className}`} />
  );
}

/** A looping muted scene clip that fills its (relative) parent; a still with reduced motion. */
export function SceneClip({ name, sizes, priority = false }: { name: string; sizes: string; priority?: boolean }) {
  const mode = usePlayback();
  const poster = `/fr/${name}-poster.jpg`;
  if (mode === "server" || mode === "still") {
    return <Image src={poster} alt="" fill priority={priority} sizes={sizes} className="object-cover" />;
  }
  return <video src={`/fr/${name}.mp4`} poster={poster} autoPlay muted loop playsInline aria-hidden className="absolute inset-0 size-full object-cover" />;
}

function Primary({ children, onClick, type = "button", className = "" }: { children: React.ReactNode; onClick?: () => void; type?: "button" | "submit"; className?: string }) {
  return (
    <button type={type} onClick={onClick}
      className={`flex h-[58px] w-full items-center justify-center rounded-[29px] bg-gradient-to-r from-teal to-teal-dark px-6 text-[17px] font-bold text-white shadow-[0_10px_22px_rgba(15,76,72,0.28)] transition hover:brightness-110 active:scale-[0.99] ${className}`}>
      {children}
    </button>
  );
}

function Secondary({ children, onClick, className = "" }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex h-[58px] w-full items-center justify-center rounded-[29px] border-[1.5px] border-teal/35 bg-white px-6 text-[17px] font-bold text-teal transition hover:bg-mint ${className}`}>
      {children}
    </button>
  );
}


function BackLink({ children, onClick, dark = false }: { children: React.ReactNode; onClick: () => void; dark?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`text-[15px] font-semibold whitespace-pre ${dark ? "text-white" : "text-teal"} hover:underline`}>
      {children}
    </button>
  );
}

function Nav({ dark = false, onHome, onCareTeam }: { dark?: boolean; onHome: () => void; onCareTeam: () => void }) {
  const t = COPY.nav;
  const link = "opacity-80 underline-offset-4 transition hover:opacity-100 hover:underline";
  return (
    <header className="relative z-20 flex h-[72px] items-center gap-6 px-5 md:h-[84px] md:px-10 xl:px-[120px]">
      <button type="button" onClick={onHome} aria-label={t.home} className="flex shrink-0 items-center gap-2.5">
        <div className="flex size-[34px] items-center justify-center rounded-[11px] bg-gradient-to-r from-teal to-teal-dark">
          <span className="font-display text-lg font-semibold leading-none text-white">V</span>
        </div>
        <span className={`text-[19px] font-extrabold ${dark ? "text-white" : "text-ink"}`}>{t.brand}</span>
        <span className={`font-display hidden text-[19px] font-semibold italic sm:inline ${dark ? "text-gold" : "text-teal"}`}>{t.guide}</span>
      </button>
      <nav aria-label="Main" className={`hidden flex-1 justify-center gap-8 text-[15px] font-semibold lg:flex ${dark ? "text-white" : "text-ink"}`}>
        <Link href="/how-it-works" className={link}>{t.links[0]}</Link>
        <Link href="/aids" className={link}>{t.links[1]}</Link>
        <button type="button" onClick={onCareTeam} className={`font-semibold ${link}`}>{t.links[2]}</button>
        <Link href="/help" className={link}>{t.links[3]}</Link>
      </nav>
      <div className="ml-auto flex items-center gap-2 lg:ml-0">
        <div className={`hidden items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 md:flex ${dark ? "bg-white/15 text-white" : "bg-ink/5 text-ink"}`}>
          <Image src="/fr/guide-avatar.png" alt="" width={32} height={32} className="size-8 rounded-2xl bg-mint-strong object-cover" />
          <div className="leading-tight">
            <p className="text-[13px] font-bold">{t.guideName}</p>
            <p className="text-[11px] font-medium opacity-70">{t.guideSub}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------- speech recognition (Web Speech API) ---------- */

type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean;
  start: (track?: MediaStreamTrack) => void; stop: () => void; abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

/**
 * Open the system's default microphone. It must be *required* ("exact"): as a mere preference Chrome
 * keeps its own choice, which can be a silent virtual device (Teams, Background Music, eqMac…).
 * Browsers without a "default" device id fall back to any microphone.
 */
async function openMicrophone(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: "default" } } });
  } catch (err) {
    if ((err as DOMException)?.name !== "OverconstrainedError") throw err;
    return navigator.mediaDevices.getUserMedia({ audio: true });
  }
}

function getRecognition(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/* ---------- the guide ---------- */

const noSubscribe = () => () => {};

/** Leave the "?to=care" / "?to=walk" entry link once the visitor moves on, keeping other parameters (like ?test=1). */
function dropCareParam() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("to")) return;
  url.searchParams.delete("to");
  window.history.replaceState(null, "", url.pathname + url.search);
}

/** After the first navigation, screens fade in (see [data-nav] in globals.css). */
function markNavigated() {
  document.documentElement.setAttribute("data-nav", "1");
}

export function FamilyGuide() {
  // Read the URL (?test=1 shows the test panel) and browser support without setting state in an effect.
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
  const voiceSupported = useSyncExternalStore(noSubscribe, () => !!getRecognition(), () => true);
  const params = new URLSearchParams(search);
  // The test panel is hidden on the public site; open it with ?test=1 for a pilot test.
  const testMode = params.get("test") === "1";

  const lang = "en";
  const [screen, setScreen] = useState<Screen>("welcome");
  const [history, setHistory] = useState<Screen[]>([]);
  // Links from the other pages ("Care team") open the guide straight on the contact screen: /?to=care
  const viaCare = params.get("to") === "care" && screen === "welcome" && history.length === 0;
  // ...and /?to=walk opens the walk through all aids (used inside the Vitalis presentation).
  const viaWalk = params.get("to") === "walk" && screen === "welcome" && history.length === 0;
  const shown: Screen = viaCare ? "ask" : viaWalk ? "walk" : screen;
  // Inside the presentation (?embed=1), arrow keys still move the slides instead of getting stuck here.
  const embedded = params.get("embed") === "1";
  useEffect(() => {
    if (!embedded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        window.parent.postMessage({ deck: e.key === "ArrowRight" ? "next" : "prev" }, window.location.origin);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [embedded]);
  const [said, setSaid] = useState("");
  const [topic, setTopic] = useState<TopicId>("forgetting");
  const [aid, setAid] = useState<AidId>("tessa");
  const [independence, setIndependence] = useState<"own" | "help" | "unsure">("unsure");
  const [showAll, setShowAll] = useState(false);
  const [walkAt, setWalkAt] = useState(-1);
  const [typed, setTyped] = useState("");

  // voice
  const [voiceDenied, setVoiceDenied] = useState(false);
  const voiceOk = voiceSupported && !voiceDenied;
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const heardRef = useRef("");

  // test mode
  const [session, setSession] = useState<TestSession | null>(null);
  const [participant, setParticipant] = useState("P1");
  const [panelOpen, setPanelOpen] = useState(false);

  const t = COPY;


  // per-screen UI state, reset on every navigation
  const [playing, setPlaying] = useState(false);
  const [together, setTogether] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<"call" | "email">("call");
  const [messageEdit, setMessage] = useState<string | null>(null);
  const [nameError, setNameError] = useState(false);
  const [askReason, setAskReason] = useState<"aid" | "contact">("aid");

  const log = (s: Screen, note?: string) => {
    setSession((cur) => {
      if (!cur || cur.finishedAt) return cur;
      const next = { ...cur, events: [...cur.events, { t: Date.now(), screen: s, note }] };
      saveSession(next);
      return next;
    });
  };

  const go = (next: Screen, note?: string) => {
    markNavigated();
    dropCareParam();
    setHistory((h) => [...h, shown]);
    setScreen(next);
    setPlaying(false);
    setTogether(false);
    if (next === "ask") setMessage(null);
    log(next, note);
    window.scrollTo({ top: 0 });
  };

  const back = () => {
    dropCareParam();
    setHistory((h) => {
      const prev = h[h.length - 1] ?? "welcome";
      setScreen(prev);
      log(prev, "back");
      return h.slice(0, -1);
    });
  };

  const restart = () => {
    stopListening(true);
    setHistory([]);
    setSaid("");
    setTyped("");
    setScreen("welcome");
    log("welcome", "restart");
  };


  /** Route what the family member said or typed. */
  const handleText = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setSaid(text);
    if (isMedicalQuestion(text)) return go("notsure", "medical question");
    const found = detectTopic(text);
    setTopic(found);
    if (SUGGESTIONS[found]) return go("question", `topic: ${found}`);
    go("noaid", `topic: ${found}`);
  };

  const pickTopic = (id: TopicId) => {
    if (id === "other") return startListening();
    setTopic(id);
    setSaid(t.welcome.topics[id]);
    if (SUGGESTIONS[id]) go("question", `tile: ${id}`);
    else go("noaid", `tile: ${id}`);
  };

  async function startListening() {
    setHeard("");
    heardRef.current = "";
    setVoiceError("");
    if (screen !== "listening") go("listening");
    const Rec = getRecognition();
    if (!Rec) return;
    // Ask for the microphone first: this shows the browser's permission prompt reliably and tells
    // us clearly when the mic is blocked or missing (speech recognition alone often fails silently).
    let stream: MediaStream;
    try {
      // "default" = the system's default microphone. Without this, Chrome may listen to whatever
      // input is set in its own settings, e.g. a silent virtual device (Teams, Background Music…).
      stream = await openMicrophone();
    } catch (err) {
      const name = (err as DOMException)?.name;
      setVoiceError(name === "NotAllowedError" || name === "SecurityError" ? "not-allowed" : "audio-capture");
      return;
    }
    try {
      const rec = new Rec();
      rec.lang = "en-GB";
      rec.interimResults = true;
      rec.continuous = true;
      rec.onresult = (e) => {
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
        heardRef.current = text;
        setHeard(text);
      };
      rec.onerror = (e) => {
        if (e.error === "aborted") return;
        setVoiceError(e.error === "service-not-allowed" ? "not-allowed" : e.error);
        setListening(false);
      };
      // The browser may stop on its own after a pause; keep what was heard so it can be used.
      rec.onend = () => {
        setListening(false);
        stream.getTracks().forEach((tr) => tr.stop());
      };
      recRef.current = rec;
      // Newer Chrome can listen to a given mic track; older browsers ignore or reject the argument.
      try { rec.start(stream.getAudioTracks()[0]); } catch { rec.start(); }
      setListening(true);
    } catch {
      stream.getTracks().forEach((tr) => tr.stop());
      setVoiceDenied(true);
    }
  }

  function stopListening(silent = false) {
    recRef.current?.stop();
    recRef.current = null;
    setListening(false);
    if (silent) return;
    const text = heardRef.current.trim();
    if (text) handleText(text);
    else setVoiceError("empty");
  }

  useEffect(() => () => recRef.current?.abort(), []);

  const ranked = rankAids(SUGGESTIONS[topic] ?? SUGGESTIONS.forgetting!, independence);
  const suggestions = showAll ? ranked : ranked.slice(0, 3);
  const a = t.aid[aid];

  /* ---------- screens ---------- */

  const welcome = (
    <main className="screen-enter relative mx-auto grid grid-cols-1 max-w-[1440px] gap-10 px-5 pb-12 pt-4 md:px-10 lg:grid-cols-[minmax(0,580px)_1fr] lg:gap-14 xl:px-[120px]">
      <Svg src="/fr/wash.svg" className="pointer-events-none absolute -left-64 -top-80 size-[700px]" />
      <div className="relative order-2 lg:pt-10">
        <p className="text-[13px] font-bold tracking-[1.3px] text-teal">{t.welcome.kicker}</p>
        <h1 className="font-display mt-3 text-[44px] font-semibold leading-[1.08] tracking-[-1px] md:text-[64px]">
          {t.welcome.titleA}<em className="font-display italic text-teal">{t.welcome.titleB}</em>
        </h1>
        <p className="mt-5 max-w-[520px] text-[17px] font-medium leading-relaxed text-muted md:text-[19px]">{t.welcome.lead}</p>
        <h2 className="mt-9 text-[19px] font-bold">{t.welcome.question}</h2>
        <ul className="mt-4 grid max-w-[560px] grid-cols-2 gap-3 sm:grid-cols-3">
          {TOPICS.map((tp) => (
            <li key={tp.id}>
              <button type="button" onClick={() => pickTopic(tp.id)}
                className="flex h-16 w-full items-center gap-2.5 rounded-[20px] bg-white py-2 pl-2.5 pr-3 text-left text-[15px] font-semibold leading-tight shadow-[0_6px_16px_rgba(15,51,48,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(15,51,48,0.12)]">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-[13px] ${tp.tint ?? "bg-mint"}`}>
                  {tp.icon ? <Svg src={tp.icon} className="size-8" /> : <span className="text-xl leading-none" aria-hidden>{tp.emoji}</span>}
                </span>
                {t.welcome.topics[tp.id]}
              </button>
            </li>
          ))}
        </ul>
        <form className="mt-6 flex max-w-[560px] items-center gap-3"
          onSubmit={(e) => { e.preventDefault(); handleText(typed); }}>
          <label className="sr-only" htmlFor="ask">{t.welcome.askPlaceholder}</label>
          <input id="ask" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t.welcome.askPlaceholder}
            className="h-[60px] min-w-0 flex-1 rounded-[30px] bg-white px-5 text-base font-medium shadow-[0_4px_14px_rgba(15,51,48,0.06)] outline-none placeholder:text-muted" />
          {typed.trim() ? (
            <button type="submit" className="h-[60px] shrink-0 rounded-[30px] bg-teal px-6 text-base font-bold text-white">{t.welcome.send}</button>
          ) : (
            <button type="button" onClick={startListening} aria-label={t.welcome.micLabel}
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-coral-light to-coral shadow-[0_8px_20px_rgba(227,97,74,0.4)] transition hover:scale-105">
              <Svg src="/fr/mic.svg" className="size-7" />
            </button>
          )}
        </form>
        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-muted">
          {t.welcome.trust.map((x) => <li key={x}>✓&nbsp; {x}</li>)}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={() => { setWalkAt(-1); go("walk", "open walk"); }}
            className="rounded-full bg-ink px-5 py-3 text-[15px] font-bold text-white shadow-[0_8px_18px_rgba(23,33,33,0.2)] transition hover:-translate-y-0.5">
            ✦&nbsp; {t.walk.open}
          </button>
          <Link href="/aids" className="text-[15px] font-bold text-teal underline underline-offset-4">{t.welcome.allAids}</Link>
        </div>
      </div>
      <div className="relative order-1 h-[360px] overflow-hidden rounded-[36px] bg-gradient-to-b from-teal-dark via-teal via-60% to-teal-light md:h-[520px] lg:order-1 lg:h-[760px] lg:rounded-[44px]">
        <Svg src="/fr/welcome-glow.svg" className="absolute left-1/2 top-[12%] size-[110%] -translate-x-1/2" />
        <Svg src="/fr/sparkle-1.svg" className="absolute right-[13%] top-[12%] size-[26px]" />
        <Svg src="/fr/sparkle-2.svg" className="absolute left-[15%] top-[55%] size-4" />
        <Svg src="/fr/sparkle-3.svg" className="absolute right-[14%] top-[50%] size-3.5" />
        <Svg src="/fr/welcome-pedestal.svg" className="absolute bottom-[4%] left-0 h-[46px] w-[50%] lg:left-[2%] lg:w-[44%]" />
        <GuideClip name="guide-wave" w={444} h={780} priority
          className="absolute bottom-[5%] left-[2%] w-[46%] min-w-[150px] max-w-[340px] lg:left-[4%] lg:w-[58%]" />
        <div className="absolute right-[5%] top-[24%] w-[min(250px,50%)] rounded-[26px] rounded-tl-lg lg:top-[38%] lg:w-[min(290px,40%)] border border-white/35 bg-[#2f6f6a]/80 px-4 py-3 text-[14px] font-medium leading-snug text-white md:bg-white/15 md:backdrop-blur-md md:px-5 md:py-4 md:text-base">
          {t.welcome.bubble}
        </div>
      </div>
    </main>
  );

  const listeningScreen = (
    <main className="screen-enter relative mx-auto grid grid-cols-1 min-h-[calc(100vh-84px)] max-w-[1440px] items-center gap-8 px-5 pb-16 md:px-10 lg:grid-cols-[1fr_auto_1fr] xl:px-[120px]">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="relative size-[760px] max-w-[160vw]">
          <Svg src="/fr/ring-1.svg" className="absolute inset-0 size-full" />
          <Svg src="/fr/ring-2.svg" className={`absolute inset-[10.5%] size-[79%] ${listening ? "[animation:pulse-ring_1.6s_ease-in-out_infinite_alternate]" : ""}`} />
          <Svg src="/fr/ring-3.svg" className="absolute inset-[21%] size-[58%]" />
          <Svg src="/fr/listen-glow.svg" className="absolute inset-[16%] size-[68%]" />
        </div>
      </div>
      <div className="relative z-10 order-2 lg:order-1">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-2 text-[13px] font-bold tracking-[1.3px] text-white">
          <Svg src="/fr/live-dot.svg" className={`size-2.5 ${listening ? "animate-pulse" : "opacity-50"}`} />{t.listening.live}
        </span>
        <p aria-live="polite" className="font-display mt-6 max-w-[440px] text-[30px] leading-tight text-white md:text-[40px]">
          {heard ? `“${heard}”` : <span className="opacity-70">{t.listening.hint}</span>}
        </p>
        <div className="mt-8 flex h-12 items-center gap-1.5" aria-hidden>
          {[10, 24, 40, 18, 48, 30, 14, 36, 22, 44, 16, 28, 12, 34, 20, 40, 14, 26].map((h, i) => (
            <span key={i} className="w-[5px] origin-center rounded-[2.5px] bg-white/75"
              style={{ height: h, animation: listening ? `wave ${0.7 + (i % 5) * 0.12}s ease-in-out ${i * 0.05}s infinite` : "none" }} />
          ))}
        </div>
        {(!voiceOk || voiceError) && (
          <form className="mt-8 max-w-[480px]" onSubmit={(e) => { e.preventDefault(); handleText(typed); }}>
            <p className="mb-3 text-[15px] font-semibold text-white/85">
              {!voiceOk ? t.listening.noVoice : (t.listening.errors[voiceError] ?? t.listening.empty)}
            </p>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="typed">{t.listening.typeInstead}</label>
              <input id="typed" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t.listening.typeInstead}
                className="h-14 min-w-0 flex-1 rounded-[28px] bg-white px-5 text-base font-medium text-ink outline-none" />
              <button type="submit" className="h-14 rounded-[28px] bg-coral px-5 font-bold text-white">{t.listening.done}</button>
            </div>
          </form>
        )}
        <div className="mt-6"><BackLink dark onClick={back}>{t.ask.back}</BackLink></div>
      </div>
      <div className="relative z-10 order-1 mx-auto lg:order-2">
        <Guide src="/fr/guide-listen.png" w={354} h={1000} className="w-[120px] md:w-[166px]" />
      </div>
      <div className="relative z-10 order-3 flex flex-col items-center gap-3 lg:items-end lg:self-end lg:pb-24">
        {voiceOk && !listening && heard.trim() ? (
          <div className="flex flex-col items-center gap-3 lg:items-end">
            <button type="button" onClick={() => handleText(heard.trim())}
              className="h-14 rounded-[28px] bg-gradient-to-r from-coral-light to-coral px-8 text-[17px] font-bold text-white shadow-[0_10px_24px_rgba(227,97,74,0.45)]">
              {t.listening.useThis} →
            </button>
            <button type="button" onClick={startListening} className="text-[15px] font-semibold text-white/80 underline underline-offset-2">
              {t.listening.again}
            </button>
          </div>
        ) : voiceOk && (
          <>
            <button type="button" onClick={() => (listening ? stopListening() : startListening())}
              aria-label={listening ? t.listening.stop : t.welcome.micLabel}
              className="flex size-[84px] items-center justify-center rounded-full border-[10px] border-white/20 bg-gradient-to-r from-coral-light to-coral shadow-[0_10px_24px_rgba(227,97,74,0.45)] transition hover:scale-105">
              {listening ? <span className="size-6 rounded-md bg-white" /> : <Svg src="/fr/mic.svg" className="size-7" />}
            </button>
            <p className="text-[15px] font-semibold text-white/75">{listening ? t.listening.stop : t.welcome.micLabel}</p>
          </>
        )}
      </div>
    </main>
  );

  const youBubble = said && (
    <div className="ml-auto w-fit max-w-[440px] rounded-[26px] rounded-tr-lg bg-gradient-to-r from-teal to-teal-dark px-5 py-3.5 text-[17px] font-medium leading-snug text-white">
      {said}
    </div>
  );

  const questionScreen = (
    <main className="screen-enter mx-auto grid grid-cols-1 max-w-[1440px] gap-8 px-5 pb-16 md:px-10 lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-10 xl:px-[120px]">
      <div className="relative mx-auto hidden w-full max-w-[560px] lg:block">
        <Svg src="/fr/blob-question.svg" className="absolute left-0 top-[40px] aspect-square w-full" />
        <Svg src="/fr/shadow-lg.svg" className="absolute bottom-0 left-[20%] h-[46px] w-[54%]" />
        <Guide src="/fr/guide-point.png" w={429} h={1000} className="relative mx-auto mt-[60px] w-[275px]" />
      </div>
      <div className="flex flex-col gap-5 lg:pt-16">
        <div className="mb-1"><BackLink onClick={back}>{t.ask.back}</BackLink></div>
        {youBubble}
        <div className="rounded-[32px] rounded-tl-lg bg-white px-6 py-7 shadow-[0_16px_36px_rgba(15,51,48,0.1)] md:px-8">
          <p className="text-xs font-bold tracking-[1.2px] text-teal">{t.question.kicker}</p>
          <h1 className="font-display mt-3 text-[30px] font-semibold leading-[1.08] tracking-[-0.8px] md:text-[40px]">{t.question.title}</h1>
          <p className="mt-3 text-base font-medium text-muted">{t.question.why}</p>
        </div>
        <ul className="mt-3 flex flex-col gap-3.5">
          {t.question.answers.map((ans) => (
            <li key={ans.id}>
              <button type="button" onClick={() => { setIndependence(ans.id); setShowAll(false); go("results", `independence: ${ans.id}`); }}
                className="flex h-[68px] w-full items-center gap-3.5 rounded-[34px] bg-white pl-3 pr-6 text-left text-[18px] font-semibold shadow-[0_6px_16px_rgba(15,51,48,0.07)] transition hover:-translate-y-0.5">
                <span className="flex size-[46px] items-center justify-center rounded-full bg-mint text-[21px]" aria-hidden>{ans.emoji}</span>
                <span className="flex-1">{ans.label}</span>
                <span className="text-xl font-bold text-teal" aria-hidden>→</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );

  const resultsScreen = (
    <main className="screen-enter mx-auto max-w-[1440px] px-5 pb-16 md:px-10 xl:px-[120px]">
      <div className="grid items-center gap-6 lg:grid-cols-[380px_1fr] lg:gap-10">
        <div className="relative mx-auto hidden h-[420px] w-[420px] lg:block">
          <Svg src="/fr/blob-results.svg" className="absolute inset-0 size-full" />
          <Svg src="/fr/shadow-sm.svg" className="absolute bottom-[0px] left-[16%] h-9 w-[52%]" />
          <Guide src="/fr/guide-point.png" w={429} h={1000} className="absolute left-[12%] top-0 w-[172px]" />
        </div>
        <div>
          <div className="mb-4"><BackLink onClick={back}>{t.ask.back}</BackLink></div>
          <p className="text-[13px] font-bold tracking-[1.3px] text-teal">{t.results.kicker}</p>
          <h1 className="font-display mt-3 text-[40px] font-semibold leading-[1.08] tracking-[-1px] md:text-[56px]">
            {t.results.titleA.replace("{n}", String(suggestions.length))}<em className="font-display italic text-teal">{t.results.titleB}</em>
          </h1>
          <p className="mt-4 max-w-[620px] text-[17px] font-medium leading-relaxed text-muted md:text-lg">{t.results.lead}</p>
        </div>
      </div>
      <ul className="mt-8 grid gap-5 md:grid-cols-3 md:gap-6">
        {suggestions.map((id, i) => {
          const info = AIDS[id];
          const best = i === 0;
          return (
            <li key={id}>
              <button type="button" onClick={() => { setAid(id); go("detail", `aid: ${id}`); }}
                className={`relative flex h-full min-h-[280px] w-full flex-col rounded-[30px] p-6 text-left transition hover:-translate-y-1 ${best ? "border-2 border-white bg-gradient-to-r from-[#dbf2e8] to-[#f7fcf7] shadow-[0_16px_34px_rgba(15,51,48,0.16)]" : "bg-white shadow-[0_8px_20px_rgba(15,51,48,0.08)]"}`}>
                <AidIcon id={id} box="size-[84px]" inner="size-[72px]" emoji="text-[46px]" />
                {best && (
                  <span className="absolute right-6 top-7 rounded-full bg-gradient-to-r from-gold to-[#fadb8c] px-2.5 py-1.5 text-[11px] font-extrabold tracking-[0.66px] text-gold-dark">
                    ★&nbsp; {t.results.best}
                  </span>
                )}
                <span className="font-display mt-5 text-[28px] font-semibold leading-tight">{t.aid[id].name}</span>
                <span className="mt-2 flex-1 text-[15px] font-medium leading-relaxed text-muted">{t.aid[id].short}</span>
                <span className="mt-4 flex items-center justify-between gap-2">
                  <Tag by={info.arrangedBy} />
                  <span className={`rounded-full px-4 py-2 text-[13px] font-bold ${best ? "bg-teal text-white" : "bg-ink/6 text-ink"}`}>{id === "tessa" ? <>▶&nbsp; {t.results.watch}</> : t.results.open}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!showAll && ranked.length > 3 && (
        <button type="button" onClick={() => { setShowAll(true); log("results", "show more"); }}
          className="mt-6 h-12 rounded-full border-[1.5px] border-teal/35 bg-white px-6 text-[15px] font-bold text-teal transition hover:bg-mint">
          {t.results.more.replace("{n}", String(ranked.length - 3))}
        </button>
      )}
      <br />
      <button type="button" onClick={() => go("noaid", "none fit")} className="mt-7 text-[15px] font-semibold text-teal underline underline-offset-2">
        {t.results.none}
      </button>
    </main>
  );

  const detailScreen = (
    <main className="screen-enter mx-auto grid grid-cols-1 max-w-[1440px] gap-8 px-5 pb-16 md:px-10 lg:grid-cols-[minmax(0,720px)_minmax(0,420px)] lg:gap-14 xl:px-[120px]">
      <div>
        <BackLink onClick={back}>{t.detail.back}</BackLink>
        <div className="relative mt-4 aspect-[720/500] overflow-hidden rounded-[34px] bg-ink shadow-[0_20px_44px_rgba(15,51,48,0.18)]">
          {aid === "tessa" && playing ? (
            <video src="/fr/concept-video.mp4#t=19,31" poster="/fr/concept-video-poster.jpg" autoPlay controls playsInline
              onPlay={() => log("detail", "video play")}
              className="size-full bg-black object-contain" />
          ) : aid === "tessa" ? (
            <button type="button" onClick={() => setPlaying(true)} aria-label={t.detail.play} className="group absolute inset-0">
              <SceneClip name="tessa-loop" priority sizes="(max-width: 1024px) 100vw, 720px" />
              <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent to-black/55" />
              <span className="absolute left-1/2 top-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-white/60 bg-white/30 backdrop-blur-md transition group-hover:scale-105">
                <Svg src="/fr/play.svg" className="size-[38px] translate-x-[2px]" />
              </span>
              <span className="absolute left-6 top-6 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-bold text-teal">{t.detail.duration}</span>
              <span className="absolute bottom-6 left-6 hidden rounded-xl bg-ink/55 px-3.5 py-2 text-[15px] font-semibold text-white sm:block">{a.caption}</span>
            </button>
          ) : (
            <div className="absolute inset-0">
              <Image src={`/fr/walk/${aid}.webp`} alt="" fill sizes="(max-width: 1024px) 100vw, 720px" className="object-cover" />
              <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent to-black/45" />
              <p className="absolute bottom-6 left-6 right-6 max-w-[520px] text-[15px] font-semibold leading-snug text-white">{a.how}</p>
            </div>
          )}
        </div>
        <p className="mt-5 max-w-[700px] text-[15px] font-medium leading-relaxed text-muted">{t.detail.note}</p>
      </div>
      <div className="flex flex-col gap-4 lg:pt-10">
        <div><Tag by={AIDS[aid].arrangedBy} /></div>
        <h1 className="font-display text-[48px] font-semibold leading-none tracking-[-1.2px] md:text-[60px]">{a.name}</h1>
        <p className="text-lg font-medium leading-relaxed text-muted">{a.tagline}</p>
        {[
          { e: "💬", h: t.detail.whatTitle, b: a.what },
          { e: "⏰", h: t.detail.howTitle, b: a.how },
          { e: "🌱", h: t.detail.whyTitle, b: a.why },
          ...(a.note ? [{ e: "⚠️", h: t.detail.noteTitle, b: a.note }] : []),
        ].map((row) => (
          <div key={row.h} className="flex gap-3.5 rounded-[20px] bg-white px-4 py-3.5 shadow-[0_4px_12px_rgba(15,51,48,0.05)]">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-mint text-lg" aria-hidden>{row.e}</span>
            <div>
              <h2 className="text-[15px] font-bold">{row.h}</h2>
              <p className="mt-0.5 text-sm leading-relaxed text-muted">{row.b}</p>
            </div>
          </div>
        ))}
        {AIDS[aid].source && (
          <p className="text-[13px] font-medium leading-relaxed text-muted">
            {t.detail.source}{" "}
            <a href={AIDS[aid].source} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal underline underline-offset-2">{t.detail.sourceLink}</a>
          </p>
        )}
        <Primary onClick={() => { setAskReason("aid"); go("ask", `ask for ${aid}`); }}>{t.detail.ask}</Primary>
        <Secondary onClick={() => { setTogether(true); log("detail", "watch together saved"); }}>
          {together ? t.detail.togetherDone : t.detail.together}
        </Secondary>
      </div>
    </main>
  );

  // "Contact the care team" from the not-sure screens asks a question; no aid is chosen then.
  const contactOnly = askReason === "contact" || viaCare;
  const message = messageEdit ?? (contactOnly ? said : t.ask.messageDefault.replace("{aid}", t.aid[aid].name).replace("{topic}", (t.welcome.topics[topic] ?? said).toLowerCase()));

  const askScreen = (
    <main className="screen-enter mx-auto grid grid-cols-1 max-w-[1440px] gap-8 px-5 pb-16 md:px-10 lg:grid-cols-[minmax(0,480px)_minmax(0,620px)] lg:justify-between xl:px-[120px]">
      <div>
        <BackLink onClick={back}>{t.ask.back}</BackLink>
        <h1 className="font-display mt-5 text-[40px] font-semibold leading-[1.08] tracking-[-1px] md:text-[56px]">
          {t.ask.titleA}<em className="font-display italic text-teal">{t.ask.titleB}</em>
        </h1>
        <p className="mt-4 text-lg font-medium leading-relaxed text-muted">{contactOnly ? t.ask.contactLead : t.ask.lead}</p>
        {!contactOnly && <div className="mt-6 flex items-center gap-4 rounded-[26px] bg-gradient-to-r from-[#dbf2e8] to-[#f7fcf7] p-[18px]">
          <AidIcon id={aid} box="size-[68px] rounded-[18px]!" inner="size-14" emoji="text-[38px]" />
          <div>
            <p className="text-[11px] font-bold tracking-[0.88px] text-teal">{t.ask.chose}</p>
            <p className="text-xl font-bold">{a.name} {t.ask.forWhom}</p>
            <p className="text-sm font-medium text-muted">{t.ask.room}</p>
          </div>
        </div>}
        <p className="mt-4 text-sm font-medium text-muted">{t.ask.privacy}</p>
        <div className="relative mt-6 hidden h-[330px] w-[300px] lg:block">
          <Svg src="/fr/blob-ask.svg" className="absolute left-0 top-0 size-[300px]" />
          <Guide src="/fr/guide-point.png" w={429} h={1000} className="absolute left-[60px] top-0 w-[142px]" />
        </div>
      </div>
      <form className="h-fit rounded-[34px] bg-white p-6 shadow-[0_18px_40px_rgba(15,51,48,0.1)] md:p-10"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) { setNameError(true); return; }
          // Prototype: nothing leaves the browser and nothing typed here is stored.
          go("sent", `method: ${method}`);
        }}>
        <label className="block rounded-[18px] bg-cream px-5 pb-3 pt-3">
          <span className="text-xs font-semibold text-muted">{t.ask.name}</span>
          <input value={name} onChange={(e) => { setName(e.target.value); setNameError(false); }} autoComplete="off"
            aria-invalid={nameError} className="mt-1 block w-full bg-transparent text-[17px] font-semibold outline-none" />
        </label>
        {nameError && <p role="alert" className="mt-2 text-sm font-semibold text-coral">{t.ask.required}</p>}
        <label className="mt-4 block rounded-[18px] bg-cream px-5 pb-3 pt-3">
          <span className="text-xs font-semibold text-muted">{t.ask.phone}</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.ask.phonePlaceholder} inputMode="tel" autoComplete="off"
            className="mt-1 block w-full bg-transparent text-[17px] font-semibold outline-none placeholder:text-muted/70" />
        </label>
        <fieldset className="mt-5">
          <legend className="text-[15px] font-bold">{t.ask.reach}</legend>
          <div className="mt-3 grid grid-cols-2 rounded-[27px] bg-sand p-1">
            {(["call", "email"] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMethod(m)} aria-pressed={method === m}
                className={`h-[46px] rounded-[23px] text-[15px] whitespace-pre transition ${method === m ? "bg-white font-bold shadow-[0_2px_8px_rgba(15,51,48,0.08)]" : "font-semibold text-muted"}`}>
                {m === "call" ? t.ask.call : t.ask.email}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="mt-5 block rounded-[18px] bg-cream px-5 pb-3 pt-3">
          <span className="text-xs font-semibold text-muted">{t.ask.message}</span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3}
            className="mt-1 block w-full resize-none bg-transparent text-base font-medium leading-relaxed outline-none" />
        </label>
        <Primary type="submit" className="mt-7">{t.ask.send}</Primary>
        <p className="mt-3 text-center text-xs font-medium text-muted">{t.ask.prototypeNote}</p>
      </form>
    </main>
  );

  const sentScreen = (
    <main className="screen-enter mx-auto grid grid-cols-1 max-w-[1440px] items-center gap-10 px-5 pb-16 md:px-10 lg:grid-cols-[minmax(0,560px)_minmax(0,540px)] lg:justify-between xl:px-[120px]">
      <div className="relative h-[380px] overflow-hidden rounded-[36px] bg-gradient-to-b from-teal-dark via-teal via-60% to-teal-light md:h-[560px] lg:h-[740px] lg:rounded-[44px]">
        <Svg src="/fr/sent-glow.svg" className="absolute left-1/2 top-[11%] size-[107%] -translate-x-1/2" />
        {CONFETTI.map(([n, left, top, size]) => (
          <Svg key={n} src={`/fr/${n}.svg`} className="absolute" style={{ left, top, width: size, height: size }} />
        ))}
        <Svg src="/fr/sent-pedestal.svg" className="absolute bottom-[3%] left-1/2 h-11 w-[46%] -translate-x-1/2" />
        <GuideClip name="guide-celebrate" w={406} h={866}
          className="absolute bottom-[5%] left-1/2 w-[42%] min-w-[150px] max-w-[277px] -translate-x-1/2 lg:w-[62%]" />
      </div>
      <div>
        <p className="text-[13px] font-bold tracking-[1.3px] text-teal">{t.sent.kicker}</p>
        <h1 className="font-display mt-3 text-[44px] font-semibold leading-[1.08] tracking-[-1.2px] md:text-[60px]">
          {t.sent.titleA}<em className="font-display italic text-teal">{t.sent.titleB}</em>
        </h1>
        <ol className="mt-9 flex flex-col gap-5">
          {t.sent.steps.map((st, i) => (
            <li key={st.title} className="flex items-center gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mint text-base font-bold text-teal">{i + 1}</span>
              <div>
                <p className="text-lg font-bold">{st.title}</p>
                <p className="text-[15px] font-medium text-muted">{st.sub}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="relative mt-9 aspect-video max-w-[440px] overflow-hidden rounded-[26px] shadow-[0_16px_36px_rgba(15,51,48,0.14)]">
          <SceneClip name="family-selfie" sizes="440px" />
        </div>
        <Secondary onClick={restart} className="mt-10 max-w-[300px]">{t.sent.again}</Secondary>
      </div>
    </main>
  );

  const notSureScreen = (variant: "notsure" | "noaid") => (
    <main className="screen-enter mx-auto grid grid-cols-1 max-w-[1440px] gap-8 px-5 pb-16 md:px-10 lg:grid-cols-[minmax(0,560px)_minmax(0,620px)] lg:justify-between xl:px-[120px]">
      <div className="relative mx-auto hidden h-[640px] w-full max-w-[560px] lg:block">
        <Svg src="/fr/blob-notsure.svg" className="absolute left-0 top-0 aspect-square w-full" />
        <Svg src="/fr/shadow-lg.svg" className="absolute bottom-0 left-[21%] h-[46px] w-[54%]" />
        <Guide src="/fr/guide-shrug.png" w={549} h={1000} className="absolute left-[2%] top-[10px] w-[329px]" />
      </div>
      <div className="flex flex-col gap-5 lg:pt-12">
        <div><BackLink onClick={back}>{t.ask.back}</BackLink></div>
        {youBubble}
        <div className="rounded-[32px] rounded-tl-lg bg-white px-6 py-7 shadow-[0_16px_36px_rgba(15,51,48,0.1)] md:px-8">
          <h1 className="font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.8px] md:text-[40px]">
            {variant === "notsure" ? t.notSure.title : t.notSure.noAidTitle}
          </h1>
          <p className="mt-3 text-[17px] font-medium leading-relaxed text-muted">{variant === "notsure" ? t.notSure.body : t.notSure.noAidBody}</p>
        </div>
        <p className="rounded-[20px] bg-mint px-5 py-4 text-[15px] font-semibold whitespace-pre-wrap">{t.notSure.why}</p>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <Primary onClick={() => { setAskReason("contact"); go("ask", "contact care team"); }}>{t.notSure.contact}</Primary>
          <Secondary onClick={restart}>{t.notSure.other}</Secondary>
        </div>
      </div>
    </main>
  );

  const dark = shown === "listening";
  const body = {
    walk: (
      <AidWalk startAt={walkAt} onBack={back}
        guide={<GuideClip name="guide-wave" w={444} h={780} className="w-full" />}
        onOpen={(id, i) => { setWalkAt(i); setAid(id); go("detail", `walk: ${id}`); }} />
    ),
    welcome, listening: listeningScreen, question: questionScreen, results: resultsScreen, detail: detailScreen,
    ask: askScreen, sent: sentScreen, notsure: notSureScreen("notsure"), noaid: notSureScreen("noaid"),
  }[shown];

  return (
    <div className={`relative min-h-screen overflow-x-clip ${dark ? "bg-gradient-to-b from-teal-dark to-teal" : "bg-cream"}`}>
      {shown !== "walk" && (
        <Nav dark={dark} onHome={restart}
          onCareTeam={() => { setAskReason("contact"); go("ask", "nav: care team"); }} />
      )}
      <div key={shown}>{body}</div>

      {testMode && session && !session.finishedAt && !panelOpen && (
        // While a participant is testing, the panel shrinks to a small recording dot so it covers nothing.
        <button type="button" onClick={() => setPanelOpen(true)} aria-label={t.test.badge}
          className="fixed bottom-3 right-3 z-50 flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1.5 text-[11px] font-bold text-white">
          <span className="size-2 animate-pulse rounded-full bg-coral" />{session.participant}
        </button>
      )}
      {testMode && (!session || session.finishedAt || panelOpen) && (
        <aside className="fixed bottom-4 right-4 z-50 w-[250px] rounded-2xl bg-ink/90 p-4 text-sm text-white shadow-xl backdrop-blur">
          <p className="text-[11px] font-bold tracking-[1.2px] text-gold">{t.test.badge}</p>
          {!session || session.finishedAt ? (
            <div className="mt-2 flex flex-col gap-2">
              <label className="text-xs text-white/70" htmlFor="pcode">{t.test.participant}</label>
              <input id="pcode" value={participant} onChange={(e) => setParticipant(e.target.value)}
                className="rounded-lg bg-white/10 px-3 py-2 text-white outline-none" />
              <button type="button" className="rounded-lg bg-coral px-3 py-2 font-bold"
                onClick={() => {
                  restart();
                  const s: TestSession = { id: `${Date.now()}`, participant, lang, startedAt: Date.now(), events: [{ t: Date.now(), screen: "welcome", note: "start" }] };
                  setSession(s);
                  saveSession(s);
                  setPanelOpen(false);
                }}>{t.test.start}</button>
              {session?.finishedAt && <p className="text-xs text-white/70">{t.test.saved} ✓</p>}
              <Link href="/results" className="text-xs font-semibold text-white underline">{t.test.results} →</Link>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-2">
              <p className="text-white/80">{session.participant} · {session.events.length} · {screen}</p>
              <button type="button" className="rounded-lg bg-white px-3 py-2 font-bold text-ink"
                onClick={() => {
                  const done = { ...session, finishedAt: Date.now() };
                  setSession(done);
                  saveSession(done);
                }}>{t.test.finish}</button>
              <button type="button" onClick={() => setPanelOpen(false)} className="text-xs text-white/70 underline">{t.test.hide}</button>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
