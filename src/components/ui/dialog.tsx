"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Dialog mit Titelzeile und Schließen-Kreuz. Nutzt das eingebaute <dialog> (Fokusfalle, Esc).
 * Am Handy schiebt er sich von unten herein.
 */
export function Dialog({
  offen,
  onSchliessen,
  titel,
  children,
}: {
  offen: boolean;
  onSchliessen: () => void;
  titel: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (offen && !d.open) d.showModal();
    if (!offen && d.open) d.close();
  }, [offen]);

  return (
    <dialog
      ref={ref}
      onClose={onSchliessen}
      onClick={(e) => {
        if (e.target === ref.current) onSchliessen();
      }}
      className="m-0 mt-auto w-full max-w-none rounded-t-kachel border border-rahmen-stark bg-flaeche p-0 text-inhalt shadow-2xl backdrop:bg-grund/70 backdrop:backdrop-blur-sm md:m-auto md:w-[28rem] md:rounded-kachel"
    >
      <div className="flex items-center justify-between border-b border-rahmen px-5 py-3.5">
        <h2 className="text-sm font-semibold">{titel}</h2>
        <button
          type="button"
          onClick={onSchliessen}
          aria-label="Schließen"
          className="grid size-8 place-items-center rounded-full text-nebentext transition hover:bg-flaeche-hover hover:text-inhalt"
        >
          <X size={16} />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
