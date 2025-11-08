import NextAuth from "next-auth";
import { eq } from "drizzle-orm";

import { getUserById } from "@/features/users/utils/user";
import { getAccountByUserId } from "@/features/authentication/utils/account";
import { getTwoFactorConfirmationByUserId } from "@/features/authentication/utils/two-factor-confirmation";

import { db } from "@/db/drizzle";
import authConfig from "@/config/auth.config";
import { twoFactorConfirmations } from "@/db/schema/users";

export const { handlers, signIn, signOut, auth, unstable_update } = NextAuth({

  callbacks: {
    // there might be instances that the user will use the API directly to send data.
    // this will server as a 2nd authentication for it (fallback effect).
    // This also improve the security of our system.
    async signIn({ user, account }) {
      // Allow OAuth without email verification
      if (account?.provider !== "credentials") {
        return true;
      }

      if (!user.id) {
        return false;
      }
      const existingUser = await getUserById(user.id);

      // TODO: add switch to turn off additional verification
      // and function that the administration can verify the user.

      // Prevent sign in without email verification
      if (!existingUser?.emailVerified) {
        return false;
      }

      if (existingUser.isTwoFactorEnabled) {
        const twoFactorConfirmation = await getTwoFactorConfirmationByUserId(existingUser.id);

        if (!twoFactorConfirmation) return false;

        // Delete two factor confirmation for next sign-in.
        await db
          .delete(twoFactorConfirmations)
          .where(
            eq(twoFactorConfirmations.id, twoFactorConfirmation.id),
          );
      }

      return true;
    },

    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }

      if (token.role) {
        session.user.role = token.role;
      }

      if (session.user) {
        session.user.isTwoFactorEnabled = token.isTwoFactorEnabled as boolean;
      }

      if (session.user && token.email) {
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.isOAuth = token.isOAuth as boolean;
        session.user.image = token.picture;
      }
      session.user.isSA = token.isSA as boolean;
            
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id; 
      }
      
      if (!token.sub) {
        return token;
      }
      // use either token.id or sub.
      const existingUser = await getUserById(token.sub);

      if (!existingUser) {
        return token;
      }

      const existingAccount = await getAccountByUserId(
        existingUser.id
      );
      
      token.isSA = existingUser.isSA;
      token.isOAuth = !!existingAccount;
      token.name = existingUser.name;
      token.email = existingUser.email;
      token.role = existingUser.role;
      token.isTwoFactorEnabled = existingUser.isTwoFactorEnabled;
      token.picture = existingUser.image;

      return token;
    }
  },
  ...authConfig
});