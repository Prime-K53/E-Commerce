import { cookies } from "next/headers";
import { normalizeLang, type Lang } from "./i18n";

/** Server-side: read the visitor's language from the cookie. */
export async function getLang(): Promise<Lang> {
  const store = await cookies();
  return normalizeLang(store.get("prime_lang")?.value);
}
