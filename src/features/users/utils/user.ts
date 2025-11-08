import { db } from "@/db/drizzle";
import { users } from "@/db/schema/users";
import { eq, inArray } from "drizzle-orm";

export const getUserByEmail = async (email: string) => {
  try {
    const data = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .then((table) => table[0]);

    return data;
  }
  catch {
    return null;
  }
};

export const getUserById = async (id: string) => {
  try {
    const data = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .then((table) => table[0]);

    return data;
  }
  catch {
    return null;
  }
};

// Function to fetch users by an array of IDs
export async function getUsersByIds(ids: string[]) {
  try {
    // Query the users table for records with matching IDs
    const result = await db
      .select()
      .from(users)
      .where(inArray(users.id, ids));

    return result; // Returns an array of user objects
  } catch (error) {
    console.error("Error fetching users by IDs:", error);
    throw new Error("Failed to fetch users");
  }
}
