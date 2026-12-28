import clsx, { type ClassValue } from "clsx";

export function cn(...eingaben: ClassValue[]) {
  return clsx(eingaben);
}
