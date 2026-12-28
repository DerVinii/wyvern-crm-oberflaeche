"use client";

import Link from "@/components/app/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

export function NavLink({ href, titel, symbol, marke }: { href: string; titel: string; symbol: ReactNode; marke?: number }) {
  const pfad = usePathname();
  const params = useSearchParams();
  const [ziel, abfrage] = href.split("?");
  const zielAnsicht = abfrage ? new URLSearchParams(abfrage).get("ansicht") : null;
  const aktuelleAnsicht = params.get("ansicht");
  const aktiv = pfad === ziel && (zielAnsicht ? aktuelleAnsicht === zielAnsicht : !aktuelleAnsicht);

  return (
    <Link
      href={href}
      aria-current={aktiv ? "page" : undefined}
      className={cn(
        "group flex h-10 items-center gap-3 rounded-feld px-3 text-sm transition md:h-9",
        aktiv
          ? "bg-white/[0.07] text-inhalt shadow-[inset_0_0_0_1px_rgb(47_199_255/0.18)]"
          : "text-nebentext hover:bg-flaeche-hover hover:text-inhalt",
      )}
    >
      <span className={cn("shrink-0", aktiv ? "text-akzent drop-shadow-[0_0_6px_rgb(47_199_255/0.7)]" : "")}>{symbol}</span>
      <span className="flex-1 truncate">{titel}</span>
      {marke ? (
        <span className="rounded-full bg-warnung px-1.5 text-[10px] font-semibold text-grund">{marke}</span>
      ) : null}
    </Link>
  );
}
