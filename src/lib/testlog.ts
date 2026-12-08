/**
 * Test mode (off by default; open the site with ?test=1 to show it). Records when each screen is reached during a pilot test,
 * so the quality criteria can be measured from the session instead of guessed:
 *  - Arranging: screens from the suggestions to "sent" (target: 3 steps or fewer)
 *  - Time to the first suggestion, time on the demonstration, total time
 * Only screen names and timestamps are stored, in this browser's localStorage. No names, phone
 * numbers or messages typed into the request form are ever stored.
 */

export type TestEvent = { t: number; screen: string; note?: string };
export type TestSession = {
  id: string;
  participant: string;
  lang: string;
  startedAt: number;
  finishedAt?: number;
  events: TestEvent[];
};

const KEY = "fr-test-sessions";

export function loadSessions(): TestSession[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "[]") as TestSession[];
  } catch {
    return [];
  }
}

export function saveSession(session: TestSession) {
  const all = loadSessions().filter((s) => s.id !== session.id);
  all.push(session);
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

export function clearSessions() {
  window.localStorage.removeItem(KEY);
}

export type SessionSummary = {
  toSuggestionsSec: number | null;
  onDemoSec: number | null;
  arrangingSteps: number | null;
  totalSec: number | null;
  path: string;
  reachedSent: boolean;
  sawNotSure: boolean;
};

export function summarize(s: TestSession): SessionSummary {
  const first = (screen: string) => s.events.find((e) => e.screen === screen);
  const sec = (a?: TestEvent, b?: TestEvent) => (a && b ? Math.round((b.t - a.t) / 100) / 10 : null);
  const start = s.events[0];
  const results = first("results");
  const sent = first("sent");

  // Screen changes only: actions inside a screen (playing the video, "watch together") are
  // logged with the same screen name and must not count as steps.
  const moves = s.events.filter((e, i) => i === 0 || e.screen !== s.events[i - 1].screen);

  // Time on the demonstration: from entering the detail screen to moving to another screen.
  let onDemo: number | null = null;
  const detailIdx = moves.findIndex((e) => e.screen === "detail");
  if (detailIdx >= 0 && moves[detailIdx + 1]) onDemo = sec(moves[detailIdx], moves[detailIdx + 1]);

  // Arranging: screens moved through after the (last) suggestions screen until "sent".
  let steps: number | null = null;
  const sentMove = moves.find((e) => e.screen === "sent");
  if (sentMove) {
    const sentIdx = moves.indexOf(sentMove);
    let lastResults = -1;
    moves.forEach((e, i) => { if (e.screen === "results" && i < sentIdx) lastResults = i; });
    if (lastResults >= 0) steps = sentIdx - lastResults;
  }

  return {
    toSuggestionsSec: sec(start, results),
    onDemoSec: onDemo,
    arrangingSteps: steps,
    totalSec: s.finishedAt && start ? Math.round((s.finishedAt - start.t) / 100) / 10 : sec(start, s.events[s.events.length - 1]),
    path: moves.map((e) => e.screen).join(" → "),
    reachedSent: !!sent,
    sawNotSure: s.events.some((e) => e.screen === "notsure"),
  };
}
