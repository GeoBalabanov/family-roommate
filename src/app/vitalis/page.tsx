import type { Metadata } from "next";
import Presentation from "@/components/Presentation";

export const metadata: Metadata = { title: "Family Roommate · Vitalis meeting" };

export default function VitalisPage() {
  return <Presentation />;
}
