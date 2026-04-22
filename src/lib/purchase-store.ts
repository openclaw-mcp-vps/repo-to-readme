import path from "node:path";

import fs from "fs-extra";

import { normalizeEmail } from "@/lib/access";

type PurchaseRecord = {
  email: string;
  source: "stripe";
  reference: string;
  purchasedAt: string;
};

type PurchaseStore = {
  purchases: Record<string, PurchaseRecord>;
};

const PURCHASE_STORE_PATH = path.join(process.cwd(), "data", "purchases.json");

async function readStore(): Promise<PurchaseStore> {
  try {
    const content = await fs.readJson(PURCHASE_STORE_PATH);
    if (content && typeof content === "object" && "purchases" in content) {
      return content as PurchaseStore;
    }
  } catch {
    // No-op: fall through to create empty store.
  }

  return { purchases: {} };
}

async function writeStore(store: PurchaseStore) {
  await fs.outputJson(PURCHASE_STORE_PATH, store, { spaces: 2 });
}

export async function recordPurchase({
  email,
  reference,
}: {
  email: string;
  reference: string;
}) {
  const normalized = normalizeEmail(email);
  const store = await readStore();

  store.purchases[normalized] = {
    email: normalized,
    source: "stripe",
    reference,
    purchasedAt: new Date().toISOString(),
  };

  await writeStore(store);
}

export async function hasPurchased(email: string) {
  const normalized = normalizeEmail(email);
  const store = await readStore();
  return Boolean(store.purchases[normalized]);
}
