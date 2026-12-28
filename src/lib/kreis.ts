// Reine Hilfsfunktion ohne Server-Bezug, damit auch Client-Komponenten sie nutzen können.
const KREISFARBEN = ["#2fc7ff", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#5eead4"];

export function kreisfarbe(schluessel: string) {
  let h = 0;
  for (const c of schluessel) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return KREISFARBEN[h % KREISFARBEN.length];
}
