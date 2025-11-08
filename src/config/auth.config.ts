import { eq } from "drizzle-orm";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Auth } from "@auth/core";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { JWT } from "next-auth/jwt";
import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";

import { db } from "@/db/drizzle";
import { users } from "@/db/schema/users";

declare module "next-auth/jwt" {
  interface JWT {
    id: string | undefined;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string | undefined;
  }
}

const maxIdleTime = Number(process.env.NEXT_PUBLIC_MAX_IDLE_LOGOUT_TIME);

export default {
  pages: {
    signIn: "/sign-in",
    error: "/sign-in"
  },
  session: {
    strategy: "jwt",
    maxAge: maxIdleTime * 60,
  },
  adapter: DrizzleAdapter(db),
  events: {
    // OAuth login, this will update the emailVerified field.
    async linkAccount({ user }) {
      if (user && user.id) {
        await db
          .update(users)
          .set({
            emailVerified: new Date(),
            isOAuth: true,
          })
          .where(
            eq(users.id, user.id),
          );
      }
    }
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  ],

} satisfies NextAuthConfig