"use client";

import { ExternalLink } from "lucide-react";
import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { feldAendern } from "@/daten/leads-aktionen";

type Feldname = "website_url" | "repo_url" | "notizen";

const HINWEIS: Record<Feldname, { etikett: string; platzhalter: string }> = {
  website_url: { etikett: "Website", platzhalter: "https://…" },
  repo_url: { etikett: "GitHub-Repo", platzhalter: "Org/Name" },
  notizen: { etikett: "Notizen", platzhalter: "Notiz …" },
};

/**
 * Direkt in der Listenzeile bearbeitbares Feld: tippen, mit Enter oder beim Verlassen speichern.
 * Bei Notizen macht Umschalt+Enter einen Zeilenumbruch. Bei bestätigten Leads nur lesen.
 */
export function FeldZelle({
  leadId,
  feld,
  wert,
  firma,
  gesperrt,
}: {
  leadId: number;
  feld: Feldname;
  wert: string | null;
  firma: string;
  gesperrt: boolean;
}) {
  const h = HINWEIS[feld];
  const [text, setText] = useState(wert ?? "");
  const [gespeichert, setGespeichert] = useState(wert ?? "");
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const [laeuft, start] = useTransition();

  // Wenn der Server nach dem Neuladen einen anderen Wert liefert, übernehmen.
  const [gesehen, setGesehen] = useState(wert ?? "");
  if (gesehen !== (wert ?? "")) {
    setGesehen(wert ?? "");
    setText(wert ?? "");
    setGespeichert(wert ?? "");
  }

  function speichern() {
    if (text.trim() === gespeichert.trim()) {
      setText(gespeichert);
      return;
    }
    setMeldung(null);
    start(async () => {
      const r = await feldAendern(leadId, feld, text);
      if (r.ok) {
        const neu = r.wert ?? "";
        setText(neu);
        setGespeichert(neu);
        setGesehen(neu);
        setMeldung({ ok: true, text: "gespeichert" });
        setTimeout(() => setMeldung((m) => (m?.ok ? null : m)), 2500);
      } else {
        setMeldung({ ok: false, text: r.meldung ?? "Das hat nicht geklappt." });
      }
    });
  }

  const klasse = cn(
    "w-full min-w-0 rounded-feld border border-transparent bg-transparent px-2 py-1 text-xs text-inhalt outline-none transition",
    "placeholder:text-nebentext/60 hover:border-rahmen-stark focus:border-akzent focus:bg-flaeche focus:ring-2 focus:ring-akzent/40",
    "disabled:cursor-not-allowed disabled:opacity-70",
    meldung && !meldung.ok && "border-fehler",
  );

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1">
        {feld === "notizen" ? (
          <textarea
            aria-label={`${h.etikett} von ${firma}`}
            rows={2}
            value={text}
            placeholder={h.platzhalter}
            disabled={gesperrt || laeuft}
            readOnly={gesperrt}
            onChange={(e) => setText(e.target.value)}
            onBlur={speichern}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            className={cn(klasse, "min-h-9 resize-y leading-snug")}
          />
        ) : (
          <input
            type="text"
            aria-label={`${h.etikett} von ${firma}`}
            value={text}
            placeholder={h.platzhalter}
            disabled={gesperrt || laeuft}
            readOnly={gesperrt}
            onChange={(e) => setText(e.target.value)}
            onBlur={speichern}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            className={cn(klasse, "h-8")}
          />
        )}
        {feld !== "notizen" && gespeichert && (
          <a
            href={gespeichert}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`${h.etikett} von ${firma} öffnen`}
            className="grid size-6 shrink-0 place-items-center rounded-feld text-nebentext transition hover:text-akzent"
          >
            <ExternalLink size={14} />
          </a>
        )}
      </div>
      {meldung && (
        <p role={meldung.ok ? "status" : "alert"} className={cn("mt-0.5 max-w-56 px-2 text-xs", meldung.ok ? "text-gut" : "text-fehler")}>
          {meldung.text}
        </p>
      )}
    </div>
  );
}
