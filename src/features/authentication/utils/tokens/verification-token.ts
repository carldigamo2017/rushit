import { db } from "@/db/drizzle";
import { eq } from "drizzle-orm";

import {
  verificationTokens,
  existingUserVerificationTokens,
} from "@/db/schema/users";

export const getVerificationTokenByToken = async (
  token: string
) => {
  try {
    const verificationToken = await db
      .select()
      .from(verificationTokens)
      .where(eq(verificationTokens.token, token))
      .then((table) => table[0]);

    return verificationToken;
  } catch {
    return null;
  }
}

export const getVerificationTokenByEmail = async (
  email: string
) => {
  try {
    const verificationToken = await db
      .select()
      .from(verificationTokens)
      .where(eq(verificationTokens.email, email))
      .then((table) => table[0]);

    return verificationToken;
  } catch {
    return null;
  }
}

export const getExistingUserVerificationTokenByToken = async (
  token: string
) => {
  try {
    const verificationToken = await db
      .select()
      .from(existingUserVerificationTokens)
      .where(eq(existingUserVerificationTokens.token, token))
      .then((table) => table[0]);

    return verificationToken;
  } catch {
    return null;
  }
}

export const getExistingUserVerificationTokenByEmail = async (
  email: string
) => {
  try {
    const verificationToken = await db
      .select()
      .from(existingUserVerificationTokens)
      .where(eq(existingUserVerificationTokens.email, email))
      .then((table) => table[0]);

    return verificationToken;
  } catch {
    return null;
  }
}