"use server";

import { signOut, auth } from "@/config/auth";

// this is to SignOut on server stuff before logging out on the client side.
export const SignOut = async () => {
  const session = await auth(); 

  if (session?.user && session.user.id) {
    const userId = session.user.id;

    // Sign out the user
    await signOut();

    return { success: "Sign-out successfully." };
  }

  return { error: "No active session found." };
};
