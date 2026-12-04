import type { Metadata } from "next";
import { ResultsTable } from "@/components/ResultsTable";

export const metadata: Metadata = { title: "Test results · Vitalis Family guide prototype" };

export default function ResultsPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-5 py-10 md:px-10">
      <p className="text-[13px] font-bold tracking-[1.3px] text-teal">PILOT TEST · FAMILY ROOMMATE</p>
      <h1 className="font-display mt-2 text-[40px] font-semibold leading-tight">Test results</h1>
      <p className="mt-3 max-w-[720px] text-muted">
        Sessions recorded on this device with the test panel. Only screen names and
        times are stored, never names, phone numbers or messages. The “Understanding” criterion (explain the aid in one minute)
        is judged by the observer and noted by hand.
      </p>
      <ResultsTable />
    </main>
  );
}
