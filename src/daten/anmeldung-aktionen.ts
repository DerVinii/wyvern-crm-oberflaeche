"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PERSON_COOKIE } from "./beispiel/personen";

export async function abmelden() {
  (await cookies()).delete(PERSON_COOKIE);
  redirect("/anmeldung");
}
