import { Download } from "lucide-react";
import type { Metadata } from "next";
import { knopfKlassen } from "@/components/ui/button";
import { Karte } from "@/components/ui/karte";
import { arbeitsBenutzer } from "@/daten/benutzer";
import { VIDEO_HINWEIS } from "@/daten/angaben";
import paket from "@/daten/skill-paket";
import { SKILL_PROMPT } from "@/daten/skill-prompt";
import { PromptKarte } from "./prompt-karte";

export const metadata: Metadata = { title: "Skills" };

const stand = paket.stand.split("-").reverse().join(".");
const groesse = `${(paket.bytes / 1024 / 1024).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB`;

function Titel({ nr, children }: { nr: string; children: React.ReactNode }) {
  return (
    <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
      <span className="text-akzent">{nr}</span> / {children}
    </h2>
  );
}

/** Alles zum Webseiten-Skill: Anleitung als Video, Download, Prompt. Die Dateien liefert /skills-datei/… nur an Angemeldete aus. */
export default async function Seite() {
  await arbeitsBenutzer();
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <p className="max-w-2xl text-sm text-nebentext">
        Der Skill <span className="text-inhalt">massenproduktion</span> bringt deinem Claude Code bei, wie wir Kundenwebseiten bauen. Schau zuerst das Video an.
      </p>

      <Karte className="p-5">
        <Titel nr="01">Anleitung ansehen</Titel>
        <video
          controls
          playsInline
          preload="metadata"
          poster="/skills-datei/vorschau"
          aria-label="Video: So richtest du den Skill massenproduktion ein"
          className="aspect-video w-full rounded-feld border border-rahmen bg-grund"
        >
          <source src="/skills-datei/video" type="video/mp4" />
          <track kind="captions" src="/skills-datei/untertitel" srcLang="de" label="Deutsch" />
        </video>
        <p className="mt-2 text-xs text-nebentext">{VIDEO_HINWEIS}</p>
      </Karte>

      <Karte className="p-5">
        <Titel nr="02">Skill herunterladen</Titel>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href="/skills-datei/paket" download={paket.datei} className={knopfKlassen()}>
            <Download size={16} /> Skill herunterladen
          </a>
          <p className="text-xs text-nebentext">
            ZIP, {groesse}, Stand {stand}. Nur für unser Team.
          </p>
        </div>
      </Karte>

      <Karte className="p-5">
        <Titel nr="03">Prompt in Claude Code einfügen</Titel>
        <PromptKarte prompt={SKILL_PROMPT} />
      </Karte>
    </div>
  );
}
