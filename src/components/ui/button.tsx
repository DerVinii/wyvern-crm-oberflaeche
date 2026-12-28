import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes } from "react";

type Variante = "haupt" | "neben" | "still" | "gefahr";

const VARIANTEN: Record<Variante, string> = {
  haupt: "bg-akzent text-grund hover:bg-akzent-hell font-semibold",
  neben: "border border-rahmen-stark bg-transparent text-inhalt hover:bg-flaeche-hover",
  still: "bg-transparent text-nebentext hover:bg-flaeche-hover hover:text-inhalt",
  gefahr: "border border-fehler/50 bg-fehler/10 text-fehler hover:bg-fehler/20",
};

export function knopfKlassen(variante: Variante = "haupt", breit = false) {
  return cn(
    "inline-flex h-11 md:h-9 select-none items-center justify-center gap-2 rounded-feld px-4 text-base md:text-sm",
    "transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
    VARIANTEN[variante],
    breit && "w-full",
  );
}

export function Button({
  variante = "haupt",
  breit,
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; breit?: boolean }) {
  return <button type={type} className={cn(knopfKlassen(variante, breit), className)} {...rest} />;
}
