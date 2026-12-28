import Image from "next/image";

/** Logo im Ring mit gesperrter Wortmarke „WYVERNAI“ (AI in Cyan) und Unterzeile. */
export function Logo({ unterzeile = "CRM", gross }: { unterzeile?: string; gross?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid shrink-0 place-items-center rounded-xl border border-rahmen-stark bg-akzent/10 ${
          gross ? "size-12" : "size-9"
        }`}
      >
        <Image
          src="/brand/logo-mark.png"
          alt=""
          width={gross ? 36 : 26}
          height={gross ? 36 : 26}
          priority
        />
      </span>
      <div className="leading-tight">
        <div className={`font-wortmarke font-bold tracking-[0.28em] ${gross ? "text-base" : "text-[13px]"}`}>
          WYVERN<span className="text-akzent">AI</span>
        </div>
        <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-nebentext">{unterzeile}</div>
      </div>
    </div>
  );
}
