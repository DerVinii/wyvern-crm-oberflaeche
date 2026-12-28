"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * Link innerhalb des CRM: lädt erst vor, wenn der Zeiger daraufsteht oder ein Finger ihn berührt.
 * Next fragt sonst für jeden sichtbaren Link beim Server nach, bis zu 33-mal je Seite und nach jeder gespeicherten Änderung wieder,
 * obwohl fast alle dieser Links nie geklickt werden. Muster aus der Next-Anleitung „Prefetching“.
 */
export default function Link({ onMouseEnter, onTouchStart, ...rest }: ComponentProps<typeof NextLink>) {
  const [nah, setNah] = useState(false);
  return (
    <NextLink
      prefetch={nah ? null : false}
      onMouseEnter={(e) => { setNah(true); onMouseEnter?.(e); }}
      onTouchStart={(e) => { setNah(true); onTouchStart?.(e); }}
      {...rest}
    />
  );
}
