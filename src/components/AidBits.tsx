import Image from "next/image";
import { AIDS, COPY, type AidId, type ArrangedBy } from "@/lib/content";

/** An aid's picture: the Figma illustration when there is one, otherwise its photo (generated, see /fr/walk). */
export function AidIcon({ id, box, inner }: { id: AidId; box: string; inner: string; emoji?: string }) {
  const info = AIDS[id];
  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[22px] ${info.tint} ${box}`} aria-hidden>
      {info.illustration
        ? <Image src={info.illustration} alt="" width={64} height={64} unoptimized className={inner} />
        : <Image src={`/fr/walk/${id}.webp`} alt="" fill sizes="140px" className="object-cover" />}
    </span>
  );
}

/** Who arranges the aid: Vitalis, the family, or still to check with the care team. */
export function Tag({ by }: { by: ArrangedBy }) {
  const label = COPY.arrangedBy[by];
  const style = by === "vitalis" ? "bg-mint text-teal" : by === "family" ? "bg-[#fff2d9] text-gold-dark" : "bg-sand text-muted";
  const dot = by === "vitalis" ? "bg-teal" : by === "family" ? "bg-gold-dark" : "bg-muted";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />{label}
    </span>
  );
}
