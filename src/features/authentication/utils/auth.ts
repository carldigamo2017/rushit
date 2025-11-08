import { eq } from "drizzle-orm";

import { db } from "@/db/drizzle";
import { auth } from "@/config/auth";
import { users } from "@/db/schema/users";

/**
 * Get the user information via server components.
 * @returns current user information
 */
export const getCurrentUser = async () => {
  const session = await auth();

  return session?.user;
};

/**
 * Get the role information of the current user.
 * This is for the support of server components.
 * @returns role of the current user.
 */
export const currentRole = async () => {
  const session = await auth();

  return session?.user?.role;
};

export const updateUserLoginAttempt = async (email: string, loginAttempt: number) => {
  try {
    await db
      .update(users)
      .set({loginAttempt: loginAttempt})
      .where(
        eq(users.email, email),
      )

    return loginAttempt;
  }
  catch (error) {
    console.error("Update User Login Attempt error. Error:", error);
    return null;
  }
};