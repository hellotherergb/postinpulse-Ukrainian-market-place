import "server-only";

import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { SEED_LISTINGS, type Listing } from "@/lib/market";

export interface StoredListing extends Omit<Listing, "mine"> {
  ownerHash: string;
}

/** Feed rows: photo data is omitted and only `imageCount` is set. */
export type ListingSummary = StoredListing;

interface ListingStore {
  all(): Promise<ListingSummary[]>;
  get(id: string): Promise<StoredListing | undefined>;
  create(listing: StoredListing): Promise<void>;
  remove(id: string, ownerHash: string): Promise<boolean>;
  removeAny(id: string): Promise<boolean>;
  removeIds(ids: string[]): Promise<void>;
  addView(id: string): Promise<void>;
}

export const hashOwner = (token: string) => createHash("sha256").update(token).digest("hex");

const showSamples = process.env.SHOW_SAMPLE_LISTINGS === "true";
const samples: StoredListing[] = SEED_LISTINGS.map((l) => ({ ...l, ownerHash: "" }));
const sampleViews = new Map<string, number>();

function postgresStore(url: string): ListingStore {
  const sql = postgres(url, { max: 5, idle_timeout: 20, prepare: false });
  let ready: Promise<unknown> | undefined;
  const init = () =>
    (ready ??= sql`
      create table if not exists listings (
        id text primary key,
        owner_hash text not null,
        created_at bigint not null,
        views integer not null default 0,
        data jsonb not null
      )
    `.catch((err) => {
      ready = undefined;
      throw err;
    }));

  type Row = { owner_hash: string; created_at: string; views: number; data: Listing; image_count?: number };
  const fromRow = (r: Row): StoredListing => ({
    ...r.data,
    ownerHash: r.owner_hash,
    createdAt: Number(r.created_at),
    views: r.views,
    ...(r.image_count !== undefined && { images: [], imageCount: r.image_count }),
  });

  return {
    async all() {
      await init();
      const rows = await sql<Row[]>`
        select owner_hash, created_at, views, data - 'images' as data,
               coalesce(jsonb_array_length(data -> 'images'), 0)::int as image_count
        from listings order by created_at desc limit 500
      `;
      return rows.map(fromRow);
    },
    async get(id) {
      await init();
      const [row] = await sql<Row[]>`select owner_hash, created_at, views, data from listings where id = ${id}`;
      return row && fromRow(row);
    },
    async create({ ownerHash, ...listing }) {
      await init();
      await sql`
        insert into listings (id, owner_hash, created_at, views, data)
        values (${listing.id}, ${ownerHash}, ${listing.createdAt}, 0, ${sql.json(JSON.parse(JSON.stringify(listing)))})
      `;
    },
    async remove(id, ownerHash) {
      await init();
      const res = await sql`delete from listings where id = ${id} and owner_hash = ${ownerHash}`;
      return res.count > 0;
    },
    async removeAny(id) {
      await init();
      const res = await sql`delete from listings where id = ${id}`;
      return res.count > 0;
    },
    async removeIds(ids) {
      await init();
      if (!ids.length) return;
      await sql`delete from listings where id in ${sql(ids)}`;
    },
    async addView(id) {
      await init();
      await sql`update listings set views = views + 1 where id = ${id}`;
    },
  };
}

// Local fallback for development and single-server hosting (including Azure
// without Postgres). Each new listing is its own file so saving photos does not
// rewrite every other listing into one giant JSON string.
function fileStore(): ListingStore {
  const dir = process.env.VERCEL ? "/tmp/postinpulse" : path.join(process.cwd(), ".data");
  const legacyFile = path.join(dir, "listings.json");
  const perDir = path.join(dir, "listings");
  let legacyCache: StoredListing[] | undefined;
  let queue: Promise<unknown> = Promise.resolve();

  function listingPath(id: string) {
    if (!/^[a-z0-9-]{1,80}$/.test(id)) return null;
    return path.join(perDir, `${id}.json`);
  }

  async function readLegacy(): Promise<StoredListing[]> {
    if (legacyCache) return legacyCache;
    try {
      const parsed = JSON.parse(await fs.readFile(legacyFile, "utf8"));
      legacyCache = Array.isArray(parsed) ? parsed : [];
    } catch {
      legacyCache = [];
    }
    return legacyCache;
  }

  function writeLegacy(mutate: (items: StoredListing[]) => StoredListing[]) {
    const run = queue.then(async () => {
      const next = mutate(await readLegacy());
      legacyCache = next;
      await fs.mkdir(dir, { recursive: true });
      const tmp = `${legacyFile}.${process.pid}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(next));
      await fs.rename(tmp, legacyFile);
    });
    queue = run.catch(() => {});
    return run;
  }

  async function readOne(id: string): Promise<StoredListing | undefined> {
    const file = listingPath(id);
    if (!file) return undefined;
    try {
      const parsed = JSON.parse(await fs.readFile(file, "utf8")) as StoredListing;
      if (!parsed || typeof parsed.id !== "string") return undefined;
      return parsed;
    } catch {
      return undefined;
    }
  }

  async function writeOne(listing: StoredListing) {
    const file = listingPath(listing.id);
    if (!file) throw new Error("bad listing id");
    await fs.mkdir(perDir, { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(listing));
    await fs.rename(tmp, file);
  }

  async function deleteOne(id: string) {
    const file = listingPath(id);
    if (file) await fs.rm(file, { force: true });
  }

  function summarize(l: StoredListing): ListingSummary {
    return { ...l, images: [], imageCount: l.images.length };
  }

  return {
    async all() {
      const byId = new Map<string, StoredListing>();
      for (const item of await readLegacy()) byId.set(item.id, item);
      let names: string[] = [];
      try {
        names = await fs.readdir(perDir);
      } catch {
        names = [];
      }
      for (const name of names) {
        if (!name.endsWith(".json") || name.includes(".tmp")) continue;
        const item = await readOne(name.slice(0, -".json".length));
        if (item) byId.set(item.id, item);
      }
      return [...byId.values()].sort((a, b) => b.createdAt - a.createdAt).map(summarize);
    },
    async get(id) {
      return (await readOne(id)) ?? (await readLegacy()).find((l) => l.id === id);
    },
    create: (listing) => writeOne(listing),
    async remove(id, ownerHash) {
      const current = (await readOne(id)) ?? (await readLegacy()).find((l) => l.id === id);
      if (!current || current.ownerHash !== ownerHash) return false;
      await deleteOne(id);
      if ((await readLegacy()).some((l) => l.id === id)) {
        await writeLegacy((items) => items.filter((l) => l.id !== id));
      }
      return true;
    },
    async removeAny(id) {
      const current = (await readOne(id)) ?? (await readLegacy()).find((l) => l.id === id);
      if (!current) return false;
      await deleteOne(id);
      if ((await readLegacy()).some((l) => l.id === id)) {
        await writeLegacy((items) => items.filter((l) => l.id !== id));
      }
      return true;
    },
    async removeIds(ids) {
      const drop = new Set(ids);
      for (const id of drop) await deleteOne(id);
      if ((await readLegacy()).some((l) => drop.has(l.id))) {
        await writeLegacy((items) => items.filter((l) => !drop.has(l.id)));
      }
    },
    async addView(id) {
      const one = await readOne(id);
      if (one) {
        await writeOne({ ...one, views: one.views + 1 });
        return;
      }
      if ((await readLegacy()).some((l) => l.id === id)) {
        await writeLegacy((items) => items.map((l) => (l.id === id ? { ...l, views: l.views + 1 } : l)));
      }
    },
  };
}

const globalStore = globalThis as unknown as { __listingStoreV3?: ListingStore };
const store = (globalStore.__listingStoreV3 ??= process.env.DATABASE_URL
  ? postgresStore(process.env.DATABASE_URL)
  : fileStore());

const seedIds = SEED_LISTINGS.map((s) => s.id);
let purged: Promise<void> | undefined;
function purgeSeed() {
  purged ??= store.removeIds(seedIds).catch((err) => {
    purged = undefined;
    console.error("purge seed listings failed", err);
  });
  return purged;
}

export async function allListings() {
  await purgeSeed();
  const real = await store.all();
  if (!showSamples) return real;
  const withViews = samples.map((s) => ({ ...s, views: s.views + (sampleViews.get(s.id) ?? 0) }));
  return [...real, ...withViews].sort((a, b) => b.createdAt - a.createdAt);
}

export async function getListing(id: string) {
  await purgeSeed();
  const real = await store.get(id);
  if (real || !showSamples) return real;
  const sample = samples.find((s) => s.id === id);
  return sample && { ...sample, views: sample.views + (sampleViews.get(id) ?? 0) };
}

export async function createListing(listing: StoredListing) {
  if (await getListing(listing.id)) throw new Error("duplicate id");
  await store.create(listing);
}

export const removeListing = (id: string, ownerHash: string) => store.remove(id, ownerHash);
export const removeListingAny = (id: string) => store.removeAny(id);

export async function addView(id: string) {
  if (samples.some((s) => s.id === id)) {
    sampleViews.set(id, (sampleViews.get(id) ?? 0) + 1);
    return;
  }
  await store.addView(id);
}
