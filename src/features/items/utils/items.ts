import { db } from "@/db/drizzle";
import { eq, and } from "drizzle-orm";

import { items } from "@/db/schema/stores";

export const getItemByIds = async (id: number, storeId: number) => {
  try {
    const data = await db
      .select()
      .from(items)
      .where(and(
        eq(items.id, id),
        eq(items.storeId, storeId),
      ))
      .then((table) => table[0]);

    return data;
  }
  catch {
    return null;
  }
};

export const getItemsByStoreId = async (storeId: number) => {
  try {
    const data = await db
      .select()
      .from(items)
      .where(eq(items.storeId, storeId));

    return data;
  }
  catch {
    return null;
  }
};

export const getItemById = async (id: number) => {
  try {
    const data = await db
      .select()
      .from(items)
      .where(eq(items.id, id));

    return data;
  }
  catch {
    return null;
  }
};
