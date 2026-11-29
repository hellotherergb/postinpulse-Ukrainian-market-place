"use client";

import { useI18n } from "@/lib/i18n";
import { useMarket } from "@/lib/store";
import { cn } from "@/lib/utils";

export function LiveBadge({ className }: { className?: string }) {
  const { ready, status, listings } = useMarket();
  const { t } = useI18n();
  const offline = ready && status === "offline";

  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur",
        className,
      )}
      aria-live="polite"
    >
      <span className="relative flex size-2">
        {!offline && ready && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        )}
        <span className={cn("relative inline-flex size-2 rounded-full", offline ? "bg-amber-500" : "bg-emerald-500")} />
      </span>
      {!ready
        ? t("Завантажуємо оголошення…")
        : offline
          ? t("Немає зʼєднання — оновимо, щойно повернеться мережа")
          : t("{n} оголошення з усієї України · оновлюється наживо", { n: listings.length })}
    </p>
  );
}
