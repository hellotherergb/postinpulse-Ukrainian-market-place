import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminSetupOpen, applySessionCookie, setupFirstAdmin } from "@/lib/server/accounts";

export default async function AdminSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  // Read the account store at request time, never at build time.
  await connection();
  const { error, done } = await searchParams;

  if (done) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Адміністратора створено</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ви увійшли як адміністратор. Відкрийте панель, щоб керувати оголошеннями.
        </p>
        {/* Plain link: a full page load so the panel picks up the new session. */}
        <a
          href="/admin"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Відкрити адмін-панель
        </a>
      </div>
    );
  }

  if (!(await adminSetupOpen())) redirect("/admin");

  async function create(formData: FormData) {
    "use server";
    const phone = String(formData.get("phone") ?? "");
    const password = String(formData.get("password") ?? "");
    const confirm = String(formData.get("confirm") ?? "");
    if (password !== confirm) {
      redirect(`/admin/setup?error=${encodeURIComponent("Паролі не збігаються")}`);
    }
    const result = await setupFirstAdmin({ phone, password });
    if (!result.ok) {
      redirect(`/admin/setup?error=${encodeURIComponent(result.error)}`);
    }
    await applySessionCookie(result.token);
    redirect("/admin/setup?done=1");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold tracking-tight">Створити адміністратора</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Одноразове налаштування. Цей номер і пароль стануть входом в адмін-панель, а сторінка закриється.
      </p>
      {error && <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <form action={create} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="setup-phone">Телефон</Label>
          <Input
            id="setup-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="username"
            required
            placeholder="+380 67 123 45 67"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="setup-password">Пароль</Label>
          <Input
            id="setup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            placeholder="Щонайменше 6 символів"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="setup-confirm">Повторіть пароль</Label>
          <Input
            id="setup-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
          />
        </div>
        <Button type="submit" className="h-11 w-full">
          Створити адміністратора
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <a href="/admin" className="hover:text-foreground">
          Адмін-панель
        </a>
      </p>
    </div>
  );
}
