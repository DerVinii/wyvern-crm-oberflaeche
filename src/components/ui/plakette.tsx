import { cn } from "@/lib/cn";
import { ALLE_STATUS, type AlleStatusName, type Ton } from "@/lib/status";
import type { ReactNode } from "react";

const TON: Record<Ton, string> = {
  neutral: "bg-nebentext/12 text-nebentext",
  cyan: "bg-akzent/12 text-akzent",
  gelb: "bg-warnung/12 text-warnung",
  gruen: "bg-gut/12 text-gut",
  rot: "bg-fehler/12 text-fehler",
};

export function Plakette({
  ton = "neutral",
  kraeftig,
  children,
}: {
  ton?: Ton;
  kraeftig?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        kraeftig ? "bg-gut font-semibold text-grund" : TON[ton],
      )}
    >
      {children}
    </span>
  );
}

export function StatusPlakette({ status }: { status: AlleStatusName }) {
  const s = ALLE_STATUS.find((x) => x.name === status);
  const kraeftig = s && "kraeftig" in s ? s.kraeftig : false;
  return (
    <Plakette ton={s?.ton ?? "neutral"} kraeftig={kraeftig}>
      {status}
    </Plakette>
  );
}
