"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-5xl font-extrabold text-primary">404</p>
      <h1 className="mt-3 text-2xl font-bold">{t("Сторінку не знайдено")}</h1>
      <p className="mt-2 text-muted-foreground">{t("Можливо, посилання застаріло або сторінку перенесли.")}</p>
      <Button render={<Link href="/" />} nativeButton={false} className="mt-6">
        {t("На головну")}
      </Button>
    </div>
  );
}
