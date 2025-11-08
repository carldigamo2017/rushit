import { db } from "@/db/drizzle";
import { userRoleChangeRequests } from "@/db/schema/users";
import { eq } from "drizzle-orm";

export const getRoleChangeRequestsById = async (id: number) => {
  try {
    const data = await db
      .select()
      .from(userRoleChangeRequests)
      .where(eq(userRoleChangeRequests.id, id))
      .then((table) => table[0]);

    return data;
  }
  catch {
    return null;
  }
};
