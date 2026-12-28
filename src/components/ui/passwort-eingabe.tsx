"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";
import { Eingabe } from "@/components/ui/feld";

/** Passwortfeld mit Auge-Symbol: zeigt oder verbirgt das eingegebene Passwort. */
export function PasswortEingabe({ className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [sichtbar, setSichtbar] = useState(false);
  return (
    <div className="relative">
      <Eingabe {...rest} type={sichtbar ? "text" : "password"} className={`pr-11 ${className ?? ""}`} />
      <button
        type="button"
        onClick={() => setSichtbar((s) => !s)}
        aria-label={sichtbar ? "Passwort verbergen" : "Passwort anzeigen"}
        aria-pressed={sichtbar}
        title={sichtbar ? "Passwort verbergen" : "Passwort anzeigen"}
        data-testid="passwort-auge"
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-nebentext transition hover:text-inhalt focus:outline-none focus-visible:text-inhalt"
      >
        {sichtbar ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}
