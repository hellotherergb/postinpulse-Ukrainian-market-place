import { cookies } from "next/headers";
import { LocaleProvider, type Locale } from "@/lib/i18n";

export async function LocaleRoot({ children }: { children: React.ReactNode }) {
  const locale: Locale = (await cookies()).get("pp_locale")?.value === "en" ? "en" : "uk";
  return <LocaleProvider initialLocale={locale}>{children}</LocaleProvider>;
}
