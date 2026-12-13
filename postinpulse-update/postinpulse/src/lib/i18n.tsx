"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CITIES, CATEGORIES, DELIVERY, type CategoryId, type DeliveryId } from "@/lib/market";

export type Locale = "uk" | "en";

const KEY = "postinpulse:locale";

function writeLocale(locale: Locale) {
  try {
    localStorage.setItem(KEY, locale);
  } catch {
    // Private mode keeps the choice for this visit.
  }
  document.cookie = `pp_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

const EN: Record<string, string> = {
  "Стрічка": "Feed",
  "Каталог": "Catalog",
  "Обране": "Saved",
  "Профіль": "Profile",
  "Основна навігація": "Main navigation",
  "Мобільна навігація": "Mobile navigation",
  "Адмін": "Admin",
  "Увійти": "Log in",
  "Продати": "Sell",
  "Подати оголошення": "Post a listing",
  "Темна тема": "Dark mode",
  "Світла тема": "Light mode",
  "English": "English",
  "Купуйте й продавайте по всій Україні без комісії для покупця. Доставка Новою поштою, Укрпоштою та Meest, оплата після перевірки товару.":
    "Buy and sell across Ukraine with no buyer fees. Nova Poshta, Ukrposhta, and Meest delivery, and you pay after checking the item.",
  "Категорії": "Categories",
  "Продавцям": "For sellers",
  "Мої оголошення та замовлення": "My listings and orders",
  "Безпечна угода — гроші продавцю після отримання": "Safe deal — the seller is paid after you receive the item",
  "Купуйте й продавайте ": "Buy and sell ",
  "по-українськи": "the Ukrainian way",
  "Ваш маркетплейс замість eBay: ціни в гривнях, доставка Новою поштою за день-два та безпечна оплата без іноземних карток.":
    "A local alternative to eBay: prices in hryvnia, Nova Poshta in a day or two, and payment without a foreign card.",
  "Або гортайте стрічку угод на весь екран": "Or swipe the full-screen deal feed",
  "Часто шукають:": "Popular searches:",
  "Свіжі оголошення": "New listings",
  "Усі оголошення": "All listings",
  "Безпечна угода": "Safe deal",
  "Гроші надходять продавцю лише після того, як ви отримали й перевірили товар.":
    "The seller is paid only after you receive the item and check it.",
  "Доставка по всій Україні": "Delivery across Ukraine",
  "Нова пошта, Укрпошта, Meest або самовивіз — продавець обирає зручне.":
    "Nova Poshta, Ukrposhta, Meest, or pickup — the seller chooses what works.",
  "0% комісії для покупця": "0% buyer fees",
  "Платите тільки ціну товару. Жодних митних зборів і конвертації валют.":
    "You pay the item price only. No customs fees and no currency conversion.",
  "Оплата при отриманні": "Pay on delivery",
  "Огляньте посилку у відділенні та оплатіть, якщо все гаразд.":
    "Open the parcel at the branch and pay if everything is fine.",
  "Є що продати?": "Have something to sell?",
  "Розмістіть оголошення за хвилину — безкоштовно. Покупці з усієї України побачать його вже сьогодні.":
    "Post a listing in a minute, for free. Buyers across Ukraine can see it today.",
  "Зарядна станція": "Power station",
  "Вишиванка": "Vyshyvanka",
  "Генератор": "Generator",
  "Коляска": "Stroller",
  "Що шукаєте?": "What are you looking for?",
  "Пошук оголошень": "Search listings",
  "Знайти": "Search",
  "Завантажуємо оголошення…": "Loading listings…",
  "Немає зʼєднання — оновимо, щойно повернеться мережа": "No connection — we’ll refresh when you’re back online",
  "{n} оголошення з усієї України · оновлюється наживо": "{n} listings from across Ukraine · updating live",
  "Поки немає оголошень": "No listings yet",
  "Демо-товари прибрано. Опублікуйте перше — його побачать усі.":
    "Sample items are off. Post the first one and everyone will see it.",
  "Немає зʼєднання": "No connection",
  "Не вдалося завантажити оголошення. Перевірте інтернет — сторінка оновиться сама, щойно мережа зʼявиться.":
    "Listings could not be loaded. Check your connection — the page refreshes when the network is back.",
  "Спробувати ще раз": "Try again",
  "Усі категорії": "All categories",
  "Фільтри": "Filters",
  "Сортування": "Sort",
  "Нічого не знайшли": "Nothing found",
  "Спробуйте змінити запит або прибрати частину фільтрів. Або розмістіть оголошення «Куплю» — продавці знайдуть вас самі.":
    "Try a different search or remove a filter. Or post a “Wanted” listing and sellers will find you.",
  "Скинути все": "Clear all",
  "Місто": "City",
  "Стан": "Condition",
  "Ціна, ₴": "Price, ₴",
  "від": "from",
  "до": "to",
  "Ціна до": "Price to",
  "Застосувати ціну": "Apply price",
  "Лише з доставкою": "Delivery only",
  "Скинути фільтри": "Clear filters",
  "Спочатку нові": "Newest",
  "Спочатку дешеві": "Lowest price",
  "Спочатку дорогі": "Highest price",
  "Популярні": "Popular",
  "Уся Україна": "All Ukraine",
  "Будь-який": "Any",
  "Нове": "New",
  "Вживане": "Used",
  "Торг": "Offers",
  "Доставка": "Delivery",
  "Моє": "Mine",
  "Прибрати з обраного": "Remove from saved",
  "Додати в обране": "Save",
  "Тут поки порожньо": "Nothing saved yet",
  "Натискайте на сердечко на оголошеннях, щоб зберегти їх і повернутися пізніше.":
    "Tap the heart on a listing to save it for later.",
  "Переглянути каталог": "Browse the catalog",
  "Сторінку не знайдено": "Page not found",
  "Можливо, посилання застаріло або сторінку перенесли.": "The link may be out of date, or the page has moved.",
  "На головну": "Home",
  "Безкоштовно. Оголошення одразу зʼявиться в каталозі.": "Free. The listing shows up in the catalog right away.",
  "Увійдіть, щоб продавати": "Log in to sell",
  "Оголошення привʼязується до акаунта, тож ви побачите його з будь-якого телефону.":
    "A listing is tied to your account, so you can see it from any phone.",
  "Створити акаунт": "Create an account",
  "У мене вже є акаунт": "I already have an account",
  "З поверненням": "Welcome back",
  "Створіть акаунт": "Create an account",
  "Увійдіть, щоб стрічка памʼятала, що вам до смаку, і щоб ваші оголошення були під рукою.":
    "Log in so the feed remembers what you like, and your listings stay with you.",
  "Номер телефону — це ваш логін. Пароль зберігається лише у зашифрованому вигляді.":
    "Your phone number is your login. The password is stored only in hashed form.",
  "Реєстрація": "Sign up",
  "Імʼя": "Name",
  "Телефон": "Phone",
  "Пароль": "Password",
  "Щонайменше 6 символів": "At least 6 characters",
  "Ваш пароль": "Your password",
  "Зачекайте…": "Please wait…",
  "Зареєструватися": "Sign up",
  "Гортати стрічку без акаунта": "Browse the feed without an account",
  "Щось пішло не так": "Something went wrong",
  "Щось пішло не так. Спробуйте ще раз.": "Something went wrong. Try again.",
  "Невірний номер або пароль": "Wrong number or password",
  "Цей номер уже зареєстрований. Увійдіть.": "This number is already registered. Log in.",
  "Як до вас звертатися?": "What should we call you?",
  "Вкажіть номер телефону": "Enter a phone number",
  "Пароль — щонайменше 6 символів": "Password must be at least 6 characters",
  "Пароль занадто довгий": "Password is too long",
  "Некоректні дані": "Invalid data",
  "Не вдалося увійти": "Could not log in",
  "Не вдалося створити акаунт": "Could not create the account",
  "Мій кабінет": "My account",
  "Нове оголошення": "New listing",
  "Мої оголошення": "My listings",
  "Мої покупки": "My orders",
  "Ставки": "Bids",
  "Ви ще нічого не продаєте": "You are not selling anything yet",
  "Розмістіть перше оголошення — це безкоштовно і займає хвилину.":
    "Post your first listing — it’s free and takes a minute.",
  "Зняти з публікації": "Unpublish",
  "Оголошення знято з публікації": "Listing unpublished",
  "Не вдалося зняти оголошення": "Could not unpublish the listing",
  "Перевірте зʼєднання та спробуйте ще раз.": "Check your connection and try again.",
  "Покупок поки немає": "No orders yet",
  "Оформлюйте замовлення з доставкою прямо на сторінці оголошення.":
    "Place a delivery order from the listing page.",
  "До каталогу": "Browse the catalog",
  "опубліковано": "posted",
  "відділення №": "branch no.",
  "Очікує відправки": "Waiting to ship",
  "Увійдіть, щоб бачити ставки.": "Log in to see bids.",
  "Увійдіть, щоб бачити свої оголошення на будь-якому пристрої.":
    "Log in to see your listings on any device.",
  " · адміністратор": " · administrator",
  "Адмін-панель": "Admin panel",
  "Вийти": "Log out",
  "Потрібен вхід": "Log in required",
  "Це панель адміністратора": "This is the admin panel",
  "Цей акаунт не має доступу. Увійдіть номером адміністратора.":
    "This account does not have access. Log in with the admin number.",
  "Демо-оголошення вимкнено. Тут лишаються лише реальні публікації — будь-яку можна зняти.":
    "Sample listings are off. Only real posts are here, and any of them can be removed.",
  "Оголошень немає.": "No listings.",
  "Видалити оголошення": "Delete listing",
  "Зняти «{title}»?": "Remove “{title}”?",
  "Оголошення знято": "Listing removed",
  "Оголошення не знайдено": "Listing not found",
  "Можливо, товар уже продали або продавець зняв оголошення з публікації.":
    "The item may already be sold, or the seller took the listing down.",
  "Навігаційний ланцюжок": "Breadcrumb",
  "Опис": "Description",
  "Категорія": "Category",
  "Можливий торг": "Open to offers",
  "Ваше оголошення": "Your listing",
  "Написати продавцю": "Message the seller",
  "Показати телефон": "Show phone",
  "відгуків": "reviews",
  "з": "since",
  "р.": "",
  "Доставка та отримання": "Delivery and pickup",
  "1–2 дні": "1–2 days",
  "2–5 днів": "2–5 days",
  "Безпечна угода.": "Safe deal.",
  "Оплата зберігається на платформі, доки ви не отримаєте товар.":
    "Payment stays on the platform until you receive the item.",
  "Схожі оголошення": "Similar listings",
  "Фото {n}": "Photo {n}",
  "Купити з доставкою": "Buy with delivery",
  "Оформлення замовлення": "Checkout",
  "Служба доставки": "Delivery service",
  "Місто доставки": "Delivery city",
  "Відділення №": "Branch no.",
  "Отримувач": "Recipient",
  "Ім'я та прізвище": "First and last name",
  "Товар": "Item",
  "Доставка (орієнтовно)": "Delivery (estimate)",
  "Разом": "Total",
  "Оплата при отриманні у відділенні після огляду товару. Без передоплати.":
    "Pay at the branch after you inspect the item. No prepayment.",
  "Підтвердити замовлення": "Confirm order",
  "Вкажіть, хто отримає посилку": "Enter who will receive the parcel",
  "Вкажіть номер для SMS від служби доставки": "Enter a number for the delivery SMS",
  "Вкажіть номер відділення або поштомату": "Enter the branch or parcel-locker number",
  "Замовлення оформлено": "Order placed",
  "{name} підтвердить відправку протягом доби. Оплата — при отриманні.":
    "{name} will confirm shipping within a day. You pay when it arrives.",
  "Номер скопійовано": "Number copied",
  "Не вдалося скопіювати номер": "Could not copy the number",
  "Звʼязатися з {name}": "Contact {name}",
  "Звʼязок": "Contact",
  "Зателефонувати": "Call",
  "Набір номера": "Opens the dialer",
  "Чат із готовим текстом": "Chat with a ready-made message",
  "Відкриє застосунок Viber": "Opens the Viber app",
  "Якщо цей номер є в Telegram": "If this number is on Telegram",
  "Коротке повідомлення": "A short message",
  "Скопіювати номер": "Copy number",
  "Торги": "Bids",
  "{n} ставок": "{n} bids",
  "Найвища ставка": "Highest bid",
  " · прийнято": " · accepted",
  "Стартова ціна {price}. Перша ставка — від цієї суми.": "Starting price {price}. The first bid must be at least that.",
  "Продавець уже прийняв ставку. Нові ставки закриті.": "The seller already accepted a bid. New bids are closed.",
  "Увійти, щоб зробити ставку": "Log in to place a bid",
  "Сума ставки в гривнях": "Bid amount in hryvnia",
  "Від {amount}": "From {amount}",
  "Надсилаємо…": "Sending…",
  "Зробити ставку": "Place a bid",
  "Ставок ще немає.": "No bids yet.",
  " · ваша": " · yours",
  "Прийняти": "Accept",
  "Ставка": "Bid",
  "Ставки на товар": "Bids on this item",
  "Ставка має бути вищою за поточну. Продавець бачить імʼя і номер.":
    "A bid must be higher than the current one. The seller sees your name and number.",
  "Ставку прийнято до торгів": "Your bid is in",
  "Ставку прийнято": "Bid accepted",
  "Не вдалося завантажити ставки": "Could not load bids",
  "Не вдалося зберегти ставку": "Could not save the bid",
  "Не вдалося прийняти ставку": "Could not accept the bid",
  "Увійдіть, щоб зробити ставку": "Log in to place a bid",
  "Не можна ставити на своє оголошення": "You can’t bid on your own listing",
  "Ставку не знайдено": "Bid not found",
  "Продавець уже прийняв ставку": "The seller already accepted a bid",
  "Не вказано ставку": "No bid amount",
  "Прийняти ставку може лише продавець": "Only the seller can accept a bid",
  "Ставки на ваші товари": "Bids on your items",
  "Поки ніхто не ставив. Ставки зʼявляться тут разом із номером покупця.":
    "Nobody has bid yet. Bids will show up here with the buyer’s number.",
  "Ваші ставки": "Your bids",
  "Ви ще не робили ставок. Кнопка «Зробити ставку» є на сторінці оголошення.":
    "You haven’t bid yet. The “Place a bid” button is on the listing page.",
  "Для тебе": "For you",
  "Підібрано за тим, що ви лайкаєте й дивитеся": "Picked from what you like and watch",
  "Гортайте — стрічка вивчить ваш смак": "Swipe — the feed will learn your taste",
  "Оновити стрічку під вас": "Refresh the feed for you",
  "Поки немає угод": "No deals yet",
  "Демо-оголошення прибрано. Перше живе оголошення зʼявиться тут.":
    "Sample listings are off. The first real listing will show up here.",
  "Поки що це все": "That’s everything for now",
  "Лайки й довгі перегляди змінюють порядок. Зайдіть пізніше — зʼявляться свіжі угоди.":
    "Likes and long views change the order. Come back later for fresh deals.",
  "Оновити": "Refresh",
  "Відкрити каталог": "Open the catalog",
  "Посилання скопійовано": "Link copied",
  "Не вдалося відкрити стрічку": "Could not open the feed",
  "Не вдалося зберегти лайк": "Could not save the like",
  "Прибрати лайк": "Unlike",
  "Подобається": "Like",
  "Звʼязатися": "Contact",
  "Прибрати із збереженого": "Unsave",
  "Зберегти": "Save",
  "Поділитися": "Share",
  "Гортайте вгору. Подвійний дотик — лайк.": "Swipe up. Double-tap to like.",
  "Не вдалося зібрати стрічку": "Could not build the feed",
  "Увійдіть, щоб лайкати": "Log in to like",
  "Популярне серед покупців": "Popular with buyers",
  "Свіже оголошення": "New listing",
  "Бо вам заходить {name}": "Because you like {name}",
  "Ви часто дивитесь {city}": "You often look at {city}",
  "Фото": "Photos",
  "До {n} фото. Перше буде обкладинкою.": "Up to {n} photos. The first one is the cover.",
  "Додати": "Add",
  "Видалити фото": "Remove photo",
  "Про товар": "About the item",
  "Назва": "Title",
  "Наприклад, «Зарядна станція EcoFlow River 2»": "For example, “EcoFlow River 2 power station”",
  "Оберіть категорію": "Choose a category",
  "Опис (за бажанням)": "Description (optional)",
  "Стан, комплектація, причина продажу, чи можлива перевірка при отриманні…":
    "Condition, what’s included, why you’re selling, and whether buyers can inspect it on delivery…",
  "Ціна": "Price",
  "Наприклад, 1500": "For example, 1500",
  "Контакти": "Contact",
  "Ваше ім'я (за бажанням)": "Your name (optional)",
  "Обробляємо фото…": "Processing photos…",
  "Опублікувати оголошення": "Publish listing",
  "Так покупці побачать ваше оголошення": "This is how buyers will see your listing",
  "Способи отримання": "How buyers can get it",
  "Напишіть, що продаєте": "Say what you’re selling",
  "Вкажіть ціну (0 — віддам безкоштовно)": "Enter a price (0 means it’s free)",
  "Оберіть хоча б один спосіб": "Choose at least one option",
  "Вкажіть номер, щоб покупці могли зателефонувати": "Enter a number so buyers can call you",
  "Частину фото не вдалося відкрити": "Some photos could not be opened",
  "Додайте їх у форматі JPG або PNG.": "Add them as JPG or PNG. iPhone HEIC photos need to be saved as JPG first.",
  "Фото занадто великі. Залиште менше знімків.": "The photos are too large. Use fewer of them.",
  "Завеликий або пошкоджений запит": "The request was too large or damaged.",
  "Вхід для адміністратора": "Administrator sign-in",
  "Введіть номер і пароль адміністратора, щоб керувати оголошеннями.":
    "Enter the administrator phone and password to manage listings.",
  "Адміністратора ще не створено.": "No administrator has been created yet.",
  "Створити адміністратора": "Create an administrator",
  "Одноразове налаштування. Цей номер і пароль стануть входом в адмін-панель, а сторінка закриється.":
    "One-time setup. This phone and password become the admin login, then this page closes.",
  "Повторіть пароль": "Repeat password",
  "Паролі не збігаються": "The passwords do not match",
  "Увійти в адмін-панель": "Sign in to the admin panel",
  "Назва вашого товару": "Your item’s title",
  "Продавець": "Seller",
  "Оголошення опубліковано": "Listing published",
  "Його вже бачать усі покупці.": "Buyers can see it now.",
  "Немає зʼєднання з інтернетом": "No internet connection",
  "Не вдалося опублікувати": "Could not publish",
  "Ваші дані збережено у формі. Натисніть «Опублікувати» ще раз, коли зʼявиться мережа.":
    "Your form is still here. Press Publish again when you’re back online.",
  "Спробуйте ще раз за хвилину.": "Try again in a minute.",
  "POST IN PULSE — на головну": "POST IN PULSE — home",
};

const CATEGORY_EN: Record<CategoryId, string> = {
  electronics: "Electronics",
  fashion: "Clothes and shoes",
  home: "Home and garden",
  kids: "Kids",
  auto: "Cars and parts",
  sport: "Sport and hobbies",
  collectibles: "Collectibles",
  books: "Books and music",
};

const CITY_EN: Record<string, string> = {
  Київ: "Kyiv",
  Львів: "Lviv",
  Одеса: "Odesa",
  Харків: "Kharkiv",
  Дніпро: "Dnipro",
  Запоріжжя: "Zaporizhzhia",
  Вінниця: "Vinnytsia",
  "Івано-Франківськ": "Ivano-Frankivsk",
  Тернопіль: "Ternopil",
  Ужгород: "Uzhhorod",
  Полтава: "Poltava",
  Чернівці: "Chernivtsi",
  Житомир: "Zhytomyr",
  Луцьк: "Lutsk",
  Рівне: "Rivne",
  Черкаси: "Cherkasy",
};

const DELIVERY_EN: Record<DeliveryId, { label: string; short: string }> = {
  nova: { label: "Nova Poshta", short: "NP" },
  ukrposhta: { label: "Ukrposhta", short: "UP" },
  meest: { label: "Meest", short: "Meest" },
  pickup: { label: "Pickup", short: "Pickup" },
};

function fill(template: string, vars?: Record<string, string | number>) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function LocaleProvider({
  initialLocale = "uk",
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "uk";
  }, [locale]);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale: (next) => {
        setLocaleState(next);
        writeLocale(next);
      },
      t: (text, vars) => fill(locale === "en" ? (EN[text] ?? text) : text, vars),
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside LocaleProvider");
  return ctx;
}

export function Tx({ text, vars }: { text: string; vars?: Record<string, string | number> }) {
  const { t } = useI18n();
  return t(text, vars);
}

export function categoryName(id: CategoryId, locale: Locale) {
  return locale === "en" ? CATEGORY_EN[id] : (CATEGORIES.find((c) => c.id === id)?.label ?? id);
}

export function placeName(city: string, locale: Locale) {
  return locale === "en" ? (CITY_EN[city] ?? city) : city;
}

export function deliveryName(id: DeliveryId, locale: Locale, short = false) {
  if (locale !== "en") {
    const row = DELIVERY.find((d) => d.id === id);
    return short ? (row?.short ?? id) : (row?.label ?? id);
  }
  const row = DELIVERY_EN[id];
  return short ? row.short : row.label;
}

export function conditionName(condition: "new" | "used", locale: Locale) {
  if (locale === "en") return condition === "new" ? "New" : "Used";
  return condition === "new" ? "Нове" : "Вживане";
}

export function listingCount(n: number, locale: Locale) {
  if (locale === "en") return n === 1 ? "1 listing" : `${n} listings`;
  const mod10 = n % 10;
  const mod100 = n % 100;
  const word = mod10 === 1 && mod100 !== 11 ? "оголошення" : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? "оголошення" : "оголошень";
  return `${n} ${word}`;
}

export const cityChoices = CITIES;

export function reasonText(
  why: { kind: string; category?: string; city?: string } | undefined,
  fallback: string,
  locale: Locale,
  t: I18nValue["t"],
) {
  if (!why) return t(fallback);
  if (why.kind === "category" && why.category) {
    return t("Бо вам заходить {name}", { name: categoryName(why.category as CategoryId, locale).toLowerCase() });
  }
  if (why.kind === "city" && why.city) return t("Ви часто дивитесь {city}", { city: placeName(why.city, locale) });
  if (why.kind === "fresh") return t("Свіже оголошення");
  if (why.kind === "popular") return t("Популярне серед покупців");
  return t(fallback);
}
