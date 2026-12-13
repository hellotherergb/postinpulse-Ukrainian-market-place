"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { placeName, useI18n } from "@/lib/i18n";
import { formatPrice } from "@/lib/market";
import { useMarket } from "@/lib/store";

function AdminSignIn() {
  const { login } = useAuth();
  const { t } = useI18n();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [setupOpen, setSetupOpen] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/admin", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { setupOpen?: boolean }) => {
        if (active) setSetupOpen(data.setupOpen === true);
      })
      .catch(() => {
        if (active) setSetupOpen(null);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      await login({ phone, password });
    } catch (err) {
      setPending(false);
      setError(err instanceof Error ? t(err.message) : t("Щось пішло не так"));
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold tracking-tight">{t("Вхід для адміністратора")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("Введіть номер і пароль адміністратора, щоб керувати оголошеннями.")}
      </p>
      {setupOpen && (
        <div className="mt-4 rounded-lg border border-primary/40 bg-primary/5 px-3 py-3 text-sm">
          <p>{t("Адміністратора ще не створено.")}</p>
          <Link href="/admin/setup" className="mt-1 inline-block font-semibold text-primary hover:underline">
            {t("Створити адміністратора")}
          </Link>
        </div>
      )}
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="admin-phone">{t("Телефон")}</Label>
          <Input
            id="admin-phone"
            type="tel"
            inputMode="tel"
            autoComplete="username"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+380 67 000 00 01"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-password">{t("Пароль")}</Label>
          <Input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={pending} className="h-11 w-full">
          {pending ? t("Зачекайте…") : t("Увійти в адмін-панель")}
        </Button>
      </form>
    </div>
  );
}

export default function AdminPage() {
  const { user, ready: authReady, logout } = useAuth();
  const { listings, ready, removeListing } = useMarket();
  const { t, locale } = useI18n();
  const [busy, setBusy] = useState<string | null>(null);

  if (!authReady || !ready) return <div className="mx-auto h-40 max-w-3xl animate-pulse px-4 py-10" />;

  if (!user) return <AdminSignIn />;

  if (!user.admin) {
    return (
      <div className="mx-auto max-w-md px-4 py-10 text-center">
        <h1 className="text-2xl font-bold">{t("Це панель адміністратора")}</h1>
        <p className="mt-2 text-muted-foreground">{t("Цей акаунт не має доступу. Увійдіть номером адміністратора.")}</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => {
            void logout();
          }}
        >
          {t("Вийти")}
        </Button>
        <AdminSignIn />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("Адмін")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("Демо-оголошення вимкнено. Тут лишаються лише реальні публікації — будь-яку можна зняти.")}
      </p>
      {listings.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed px-6 py-14 text-center text-sm text-muted-foreground">
          {t("Оголошень немає.")}
        </p>
      ) : (
        <ul className="mt-6 divide-y rounded-xl border bg-card">
          {listings.map((listing) => (
            <li key={listing.id} className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <Link href={`/listing/${listing.id}`} className="line-clamp-1 font-medium hover:underline">
                  {listing.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {formatPrice(listing.price, locale)} · {placeName(listing.city, locale)} · {listing.seller.name} · {listing.seller.phone}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("Видалити оголошення")}
                disabled={busy === listing.id}
                onClick={() => {
                  if (!window.confirm(t("Зняти «{title}»?", { title: listing.title }))) return;
                  setBusy(listing.id);
                  removeListing(listing.id)
                    .then(() => toast.success(t("Оголошення знято")))
                    .catch(() => toast.warning(t("Не вдалося зняти оголошення")))
                    .finally(() => setBusy(null));
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
