import { cn } from "@/lib/cn";
import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";

/** Tabellenkarte: feiner Rahmen, 12 px Rundung, immer sichtbarer waagerechter Schieberegler. */
export function Tabelle({ className, children, ...rest }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="schieber rounded-karte border border-rahmen bg-flaeche/80">
      <table className={cn("w-full min-w-[56rem] border-collapse text-sm", className)} {...rest}>
        {children}
      </table>
    </div>
  );
}

export function Kopf({ className, ...rest }: ThHTMLAttributes<HTMLTableCellElement> & { rechts?: boolean }) {
  return (
    <th
      className={cn(
        "border-b border-rahmen px-4 py-3 text-left font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-nebentext",
        className,
      )}
      {...rest}
    />
  );
}

export function Zelle({ className, rechts, ...rest }: TdHTMLAttributes<HTMLTableCellElement> & { rechts?: boolean }) {
  return (
    <td
      className={cn("border-b border-rahmen/70 px-4 py-3 align-middle", rechts && "text-right tabular-nums", className)}
      {...rest}
    />
  );
}

/** Zwei Zeilen in einer Zelle: oben der Hauptwert, darunter klein und grau die Nebenangabe. */
export function ZweiZeilen({ haupt, neben }: { haupt: string; neben?: string }) {
  return (
    <div className="min-w-0">
      <div className="truncate font-medium">{haupt}</div>
      {neben && <div className="truncate text-xs text-nebentext">{neben}</div>}
    </div>
  );
}
