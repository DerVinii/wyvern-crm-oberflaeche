import { cn } from "@/lib/cn";
import type { HTMLAttributes } from "react";

export function Karte({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-karte border border-rahmen bg-flaeche/80", className)} {...rest} />;
}

/** Ruhige Karte für leere Zustände: ein Satz. */
export function LeerZustand({ text }: { text: string }) {
  return (
    <div className="px-4 py-10 text-center text-sm text-nebentext">{text}</div>
  );
}
