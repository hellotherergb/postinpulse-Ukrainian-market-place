"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";

export default function AdminSetupPage() {
  const { t } = useI18n();
  const [open, setOpen] = useState<boolean | null>(null);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/setup", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { open?: boolean }) => {
        if (!active) return;
        if (data.open === false) window.location.replace("/admin");
        else setOpen(data.open === true);
      })
      .catch(() => {
        if (active) setError(t("Сервіс тимчасово недоступний"));
      });
    return () => {
      active = false;
    };
  }, [t]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError(t("Паролі не збігаються"));
      return;
    }
    setPending(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Щось пішло не так");
      window.location.replace("/admin");
    } catch (err) {
      setPending(false);
      setError(err instanceof Error ? t(err.message) : t("Щось пішло не так"));
    }
  }

  if (open === null && !error) return <div className="mx-auto h-60 max-w-md animate-pulse px-4 py-16" />;

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold tracking-tight">{t("Створити адміністратора")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("Одноразове налаштування. Цей номер і пароль стануть входом в адмін-панель, а сторінка закриється.")}
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="setup-phone">{t("Телефон")}</Label>
          <Input
            id="setup-phone"
            type="tel"
            inputMode="tel"
            autoComplete="username"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+380 67 123 45 67"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="setup-password">{t("Пароль")}</Label>
          <Input
            id="setup-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("Щонайменше 6 символів")}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="setup-confirm">{t("Повторіть пароль")}</Label>
          <Input
            id="setup-confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={pending || open === false} className="h-11 w-full">
          {pending ? t("Зачекайте…") : t("Створити адміністратора")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/admin" className="hover:text-foreground">
          {t("Адмін-панель")}
        </Link>
      </p>
    </div>
  );
}
