import { redirect } from "next/navigation";

import { auth } from "@/config/auth";

export const ProtectedPage = async () => {
  const session = await auth();

  if (!session) {
    redirect("/sign-in");
  }
};
