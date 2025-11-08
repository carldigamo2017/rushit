"use server";

import * as z from "zod";
import { AuthError } from "next-auth";
import { eq } from "drizzle-orm";

import { getUserByEmail } from "@/features/users/utils/user";

import { db } from "@/db/drizzle";
import { signIn } from "@/config/auth";
import { DEFAULT_LOGIN_REDIRECT } from "@/config/routes";
import { twoFactorTokens, twoFactorConfirmations } from "@/db/schema/users";

import { SignInSchema } from "../schemas";
import { updateUserLoginAttempt } from "../utils/auth";
import { getTwoFactorTokenByEmail } from "../utils/tokens/two-factor-token";
import { sendTwoFactorTokenEmail } from "../mails/send-two-factor-token-email";
import { getTwoFactorConfirmationByUserId } from "../utils/two-factor-confirmation";
import { sendNewUserVerificationEmail } from "../mails/send-new-user-verification-email";
import { generateVerificationToken, generateTwoFactorToken } from "../utils/tokens/token-generator";

/**
 * @brief Signs in a user using the provided credentials.
 * 
 * @param values An object containing the user's email, password, and optionally a two-factor authentication code.
 * @param callbackUrl (Optional) A URL to redirect the user to after successful sign-in.
 * 
 * @returns A Promise that resolves when the sign-in operation completes.
 * 
 * @details
 * The `values` parameter must conform to the `SignInSchema`:
 * - `email`: Required, must be a valid email address.
 * - `password`: Required, must be a non-empty string.
 * - `code`: Optional two-factor authentication code (if applicable).
 */
export const SignIn = async (
  values: z.infer<typeof SignInSchema>,
  callbackUrl?: string | null,
) => {
  const validatedFields = SignInSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { email, password, code } = validatedFields.data;

  const existingUser = await getUserByEmail(email);

  if (!existingUser || !existingUser.email || !existingUser.password) {
    return { error: "Email does not exist!" }
  }
  
  // Check brute force login.
  if (existingUser.loginMaxAttempt === 0) {
    // let it pass (do nothing). 0 means infinite.
  }
  else if (existingUser.loginAttempt === existingUser.loginMaxAttempt) {
    return { error: "Sign-in attempt limit reached. Please contact support for assistance."};
  }

  // check if the user is email verified.
  if (process.env.IS_EXTRA_AUTH_SERVICE_ENABLE === "true") {
    if (!existingUser.emailVerified) {
      const verificationToken = await generateVerificationToken(
        existingUser.email,
      );

      if (!verificationToken.email) {
        return { error: "Something went wrong!" };
      }

      await sendNewUserVerificationEmail(
        verificationToken.email,
        verificationToken.token,
      );

      return { success: "Confirmation email sent!" };
    }
  }

  // For enabled Two factor authentication.
  if (existingUser.isTwoFactorEnabled && existingUser.email) {
    if (code) {
      const twoFactorToken = await getTwoFactorTokenByEmail(
        existingUser.email
      );

      if (!twoFactorToken) {
        return { error: "Invalid code!" };
      }

      if (twoFactorToken.token !== code) {
        return { error: "Invalid code!" };
      }

      const hasExpired = new Date(twoFactorToken.expires) < new Date();
      if (hasExpired) {
        return { error: "Code expired!" };
      }

      // delete the Two factor token.
      await db
        .delete(twoFactorTokens)
        .where(
          eq(twoFactorTokens.id, twoFactorToken.id),
        );

      // check for the existing confirmation email.
      const existingConfirmation = await getTwoFactorConfirmationByUserId(
        existingUser.id
      );
      
      // if already exist, delete the existing confirmation.
      if (existingConfirmation) {
        await db
          .delete(twoFactorConfirmations)
          .where(
            eq(twoFactorConfirmations.id, existingConfirmation.id),
          );
      }
      
      // create two factor confirmation.
      await db
        .insert(twoFactorConfirmations)
        .values({
          userId: existingUser.id,
        });
    }
    else {
      const twoFactorToken = await generateTwoFactorToken(existingUser.email)
      await sendTwoFactorTokenEmail(
        twoFactorToken.email,
        twoFactorToken.token,
      );

      return { twoFactor: true };
    }
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl || DEFAULT_LOGIN_REDIRECT,
    })
  }
  catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
        case "CallbackRouteError":
          await updateUserLoginAttempt(email, existingUser.loginAttempt + 1);
          return { error: "Invalid credentials!" }
        default:
          return { error: "Something went wrong!" }
      }
    }

    throw error;
  }

}