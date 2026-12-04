"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { clearSessions, loadSessions, summarize, type TestSession } from "@/lib/testlog";

const noSubscribe = () => () => {};
let cache: { raw: string; sessions: TestSession[] } = { raw: "", sessions: [] };
function snapshot() {
  const raw = window.localStorage.getItem("fr-test-sessions") || "[]";
  if (raw !== cache.raw) cache = { raw, sessions: loadSessions() };
  return cache.sessions;
}
const empty: TestSession[] = [];

export function ResultsTable() {
  const [version, setVersion] = useState(0);
  const sessions = useSyncExternalStore(noSubscribe, snapshot, () => empty);
  void version;

  const rows = sessions.map((s) => ({ s, sum: summarize(s) }));
  const done = rows.filter((r) => r.sum.reachedSent);
  const metArranging = done.filter((r) => r.sum.arrangingSteps !== null && r.sum.arrangingSteps <= 3).length;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "family-roommate-test-sessions.json";
    a.click();
  };

  if (!sessions.length) {
    return <p className="mt-10 rounded-2xl bg-white p-6 text-muted">No sessions yet. Open the guide and press “Start session”.</p>;
  }

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Sessions" value={`${sessions.length}`} />
        <Stat label="Reached “sent”" value={`${done.length} / ${sessions.length}`} />
        <Stat label="Arranging met (≤ 3 steps)" value={`${metArranging} / ${done.length || 0}`} hint="Criterion met when 4 of 5 participants reach it" />
      </div>
      <div className="mt-8 overflow-x-auto rounded-2xl border-2 border-ink">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-ink text-xs uppercase tracking-wider text-cream">
            <tr>
              {["Participant", "Lang", "To suggestions", "On demo", "Steps to send", "Total", "Path"].map((h) => (
                <th key={h} className="px-3 py-3 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ s, sum }) => (
              <tr key={s.id} className="border-t border-ink/15 bg-white align-top">
                <td className="px-3 py-3 font-bold">{s.participant}</td>
                <td className="px-3 py-3 uppercase">{s.lang}</td>
                <td className="px-3 py-3">{sum.toSuggestionsSec ?? "–"} s</td>
                <td className="px-3 py-3">{sum.onDemoSec ?? "–"} s</td>
                <td className={`px-3 py-3 font-bold ${sum.arrangingSteps !== null && sum.arrangingSteps <= 3 ? "text-teal" : "text-coral"}`}>
                  {sum.arrangingSteps ?? "–"}
                </td>
                <td className="px-3 py-3">{sum.totalSec ?? "–"} s</td>
                <td className="px-3 py-3 text-xs text-muted">{sum.path}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={exportJson} className="rounded-full bg-teal px-5 py-3 font-bold text-white">Download as JSON</button>
        <button type="button" onClick={() => { if (confirm("Delete all test sessions on this device?")) { clearSessions(); cache = { raw: "", sessions: [] }; setVersion((v) => v + 1); } }}
          className="rounded-full border-2 border-ink/20 px-5 py-3 font-bold">Clear</button>
        <Link href="/" className="rounded-full px-5 py-3 font-bold text-teal underline">Back to the guide</Link>
      </div>
    </>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_6px_16px_rgba(15,51,48,0.07)]">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="font-display mt-1 text-3xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
