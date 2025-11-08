import { db } from "@/db/drizzle";
import { accounts } from "@/db/schema/users";
import { eq } from "drizzle-orm";

/**
 * This will get the account information of the current user
 * @param userId - in
 * @returns account information from the db. 
 */
export const getAccountByUserId = async (userId: string) => {
  try {
    const data = await db
      .select()
      .from(accounts)
      .where(eq(accounts.userId, userId))
      .then((table) => table[0]);

    return data;
  }
  catch (error) {
    console.error("Failed to get account. Error:", error);
    return null;
  }
};