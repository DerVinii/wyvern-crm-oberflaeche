"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Der Prompt zum Lesen und Kopieren. Klappt das Kopieren nicht, steht das da, und der Text lässt sich von Hand markieren. */
export function PromptKarte({ prompt }: { prompt: string }) {
  const [stand, setStand] = useState<"bereit" | "kopiert" | "fehler">("bereit");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(prompt);
              setStand("kopiert");
              setTimeout(() => setStand("bereit"), 4000);
            } catch {
              setStand("fehler");
            }
          }}
        >
          {stand === "kopiert" ? <Check size={16} /> : <Copy size={16} />} {stand === "kopiert" ? "Kopiert" : "Prompt kopieren"}
        </Button>
        <p role="status" className="text-xs text-nebentext">
          {stand === "kopiert" && "Jetzt in Claude Code einfügen und Enter drücken."}
          {stand === "fehler" && "Kopieren ging nicht. Bitte den Text unten markieren und von Hand kopieren."}
        </p>
      </div>
      <pre
        tabIndex={0}
        aria-label="Prompt für Claude Code"
        data-testid="skill-prompt"
        className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-feld border border-rahmen bg-grund/60 px-4 py-3 font-mono text-xs leading-relaxed text-inhalt"
      >
        {prompt}
      </pre>
    </div>
  );
}
