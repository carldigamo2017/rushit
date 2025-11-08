import { redirect } from "next/navigation";

import { auth } from "@/config/auth";
import { DEFAULT_LOGIN_REDIRECT } from '@/config/routes';

export const SignedInRedirector = async () => {
  const session = await auth();

  if (session) {
    redirect(DEFAULT_LOGIN_REDIRECT);
  }
};
