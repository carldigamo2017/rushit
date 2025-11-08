import { db } from "@/db/drizzle";
import { eq } from "drizzle-orm";

import { stores } from "@/db/schema/stores";

export const getStoreById = async (id: number) => {
  try {
    const data = await db
      .select()
      .from(stores)
      .where(eq(stores.id, id))
      .then((table) => table[0]);

    return data;
  }
  catch {
    return null;
  }
};

export const getStoreBySlug = async (slug: string) => {
  try {
    const data = await db
      .select()
      .from(stores)
      .where(eq(stores.slug, slug))
      .then((table) => table[0]);

    return data;
  }
  catch {
    return null;
  }
};