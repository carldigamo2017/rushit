import crypto from "crypto";
import { createId } from "@paralleldrive/cuid2"
import { eq, and } from "drizzle-orm";

import {
  getVerificationTokenByEmail,
  getExistingUserVerificationTokenByEmail
} from "@/features/authentication/utils/tokens/verification-token";
import { getTwoFactorTokenByEmail } from "@/features/authentication/utils/tokens/two-factor-token";
import { getPasswordResetTokenByEmail } from "@/features/authentication/utils/tokens/password-reset-token";

import {
  twoFactorTokens,
  verificationTokens,
  passwordResetTokens,
  existingUserVerificationTokens,
} from "@/db/schema/users";
import { db } from "@/db/drizzle";

export const generateTwoFactorToken = async (email: string) => {
  // when writing numbers in Javascript, adding '_' when writing a number
  // will help you read numbers well.
  const token = crypto.randomInt(100_000, 1_000_000).toString();
  // 5mins = (5sec * 60sec * 1000ms)
  const expires = new Date(new Date().getTime() + 5 * 60 * 1000);

  const existingToken = await getTwoFactorTokenByEmail(email);

  if (existingToken) {
    await db
      .delete(twoFactorTokens)
      .where(
        eq(twoFactorTokens.id, existingToken.id),
      );
  }

  const [twoFactorToken] = await db
    .insert(twoFactorTokens)
    .values({
      email: email,
      token: token,
      expires: expires,
    }).$returningId();
  
  const [data] = await db
    .select()
    .from(twoFactorTokens)
    .where(
      eq(twoFactorTokens.id, twoFactorToken.id),
    );

  return data;
}

export const generatePasswordResetToken = async (email: string) => {
  const token = createId();
  // 3600sec(1hr) * 1000ms
  const expires = new Date(new Date().getTime() + 3600 * 1000);

  // check if the token is send for this email.
  const existingToken = await getPasswordResetTokenByEmail(email);
  
   // remove the existing token from db.
  if (existingToken) {
    await db.delete(passwordResetTokens)
    .where(
      eq(passwordResetTokens.id, existingToken.id),
    );
  }

  // create new token.
  const [passwordResetToken] = await db
    .insert(passwordResetTokens)
    .values({
      token: token,
      expires: expires,
      email: email,
    }).$returningId();
  
  const [data] = await db
    .select()
    .from(passwordResetTokens)
    .where(
      eq(passwordResetTokens.id, passwordResetToken.id),
    );

  return data;
}

export const generateVerificationToken = async (email: string) => {
  const token = createId();
  // 3600sec(1hr) * 1000ms
  const expires = new Date(new Date().getTime() + 3600 * 1000);
  // check if the token is send for this email.
  const existingToken = await getVerificationTokenByEmail(email);
  // remove the existing token from db.
  if (existingToken) {
    await db.delete(verificationTokens)
    .where(
      eq(verificationTokens.identifier, existingToken.identifier),
    );
  }

  // create new token.
  await db
    .insert(verificationTokens)
    .values({
      identifier: createId(),
      token: token,
      expires: expires,
      email: email,
    }).$returningId();

  const [data] = await db
    .select()
    .from(verificationTokens)
    .where(
      and(
        eq(verificationTokens.token, token),
        eq(verificationTokens.email, email),
      ),
    );
  
  return data;
};


export const generateExistingUserVerificationToken = async (
  email: string, prevEmail: string
) => {
  const token = createId();
  // 3600sec(1hr) * 1000ms
  const expires = new Date(new Date().getTime() + 3600 * 1000);
  // check if the token is send for this email.
  const existingToken = await getExistingUserVerificationTokenByEmail(email);
  // remove the existing token from db.
  if (existingToken) {
    await db.delete(existingUserVerificationTokens)
    .where(
      eq(existingUserVerificationTokens.identifier, existingToken.identifier),
    );
  }

  // create new token.
  await db
    .insert(existingUserVerificationTokens)
    .values({
      identifier: createId(),
      token: token,
      expires: expires,
      email: email,
      prevEmail: prevEmail,
    }).$returningId();

  const [data] = await db
    .select()
    .from(existingUserVerificationTokens)
    .where(
      and(
        eq(existingUserVerificationTokens.token, token),
        eq(existingUserVerificationTokens.email, email),
      ),
    );
  
  return data;
};