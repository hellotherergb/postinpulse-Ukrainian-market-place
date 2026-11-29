"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ViewControls({ tone = "default" }: { tone?: "default" | "feed" }) {
  const { locale, setLocale, t } = useI18n();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  const onFeed = tone === "feed";

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        aria-label={dark ? t("Світла тема") : t("Темна тема")}
        onClick={() => setTheme(dark ? "light" : "dark")}
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-lg transition",
          onFeed ? "text-white hover:bg-white/10" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
        )}
      >
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>
      <button
        type="button"
        aria-label={locale === "en" ? "Українська" : "English"}
        onClick={() => setLocale(locale === "en" ? "uk" : "en")}
        className={cn(
          "h-9 rounded-lg px-2 text-sm font-semibold transition",
          onFeed ? "text-white hover:bg-white/10" : "text-foreground hover:bg-secondary",
        )}
      >
        <span className="sm:hidden">{locale === "en" ? "UA" : "EN"}</span>
        <span className="hidden sm:inline">{locale === "en" ? "Українська" : "English"}</span>
      </button>
    </div>
  );
}
