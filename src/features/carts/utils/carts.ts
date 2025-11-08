import { db } from "@/db/drizzle";
import { eq, and } from "drizzle-orm";

import { carts } from "@/db/schema/stores";

export const getCartItemByItemId = async (id: number, userId: string) => {
  try {
    const data = await db
      .select()
      .from(carts)
      .where(and(
        eq(carts.itemId, id),
        eq(carts.userId, userId),
      ));

    return data;
  }
  catch {
    return null;
  }
};
