import { cn } from "@/lib/cn";
import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const FELD =
  "h-11 md:h-9 w-full rounded-feld border border-rahmen-stark bg-flaeche px-3 text-base md:text-sm text-inhalt " +
  "placeholder:text-nebentext/70 transition focus:border-akzent focus:outline-none focus:ring-2 focus:ring-akzent/40";

export function Eingabe({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(FELD, className)} {...rest} />;
}

export const Textbereich = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textbereich(
  { className, ...rest },
  ref,
) {
  return <textarea ref={ref} className={cn(FELD, "h-auto min-h-24 py-2 leading-relaxed md:h-auto", className)} {...rest} />;
});

export function Auswahl({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(FELD, className)} {...rest}>
      {children}
    </select>
  );
}

/** Feld mit kleiner Beschriftung darüber (Etikett-Schrift). */
export function Feld({
  etikett,
  hinweis,
  fehler,
  fuer,
  children,
}: {
  etikett: string;
  hinweis?: string;
  fehler?: string;
  fuer?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fuer} className="font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
        {etikett}
      </label>
      {children}
      {fehler ? (
        <p role="alert" className="text-xs text-fehler">
          {fehler}
        </p>
      ) : (
        hinweis && <p className="text-xs text-nebentext">{hinweis}</p>
      )}
    </div>
  );
}
