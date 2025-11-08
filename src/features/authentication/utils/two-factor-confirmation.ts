import { db } from "@/db/drizzle";
import { eq } from "drizzle-orm";

import { twoFactorConfirmations } from "@/db/schema/users";

export const getTwoFactorConfirmationByUserId = async (
  userId: string
) => {
  try {
    const twoFactorConfirmation = await db
      .select()
      .from(twoFactorConfirmations)
      .where(eq(twoFactorConfirmations.userId, userId))
      .then((table) => table[0]);
  
    return twoFactorConfirmation;
  } catch {
    return null;
  }
};

