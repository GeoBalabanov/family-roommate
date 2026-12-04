import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Only the WONK axis is used by the design (SOFT stays at its default 0); fewer axes and one
// subset keep the heading font small, so the headline paints fast on phones.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["WONK"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vitalis Family guide · prototype",
  description:
    "A test prototype of Family Roommate: a guide that helps family members of Vitalis residents find, understand and request care innovations.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#fbf7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} h-full`}>
      <body className="min-h-full bg-cream text-ink">{children}</body>
    </html>
  );
}
