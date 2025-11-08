import { z } from "zod";
import { Hono } from "hono";
import bcrypt from "bcryptjs";
import { eq, and } from "drizzle-orm";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";

import { getUserByEmail } from "@/features/users/utils/user";

import {
  users,
  verificationTokens,
  passwordResetTokens
} from "@/db/schema/users";
import { db } from "@/db/drizzle";

import {
  SignUpSchema,
  NewPasswordSchema,
  ResetPasswordSchema,
} from "../schemas";
import {
  generateVerificationToken,
  generatePasswordResetToken,
} from "../utils/tokens/token-generator";
import {
  getVerificationTokenByToken,
  getExistingUserVerificationTokenByToken,
} from "../utils/tokens/verification-token";
import { getCurrentUser } from "../utils/auth";
import { sendPasswordResetEmail } from "../mails/send-password-reset-email";
import { getPasswordResetTokenByToken } from "../utils/tokens/password-reset-token";
import { sendNewUserVerificationEmail } from "../mails/send-new-user-verification-email";

const app = new Hono()
  // get current user.
  .get(
    "/current",
    verifyAuth(),
    async (c) => {
      const user = await getCurrentUser();
      if (!user) {
        return c.json({ error: "Unauthorized" }, 400);
      }

      return c.json({ user })
    }
  )
  
  // sign-up users.
  .post(
    "/sign-up",
    zValidator("json", SignUpSchema),
    async (c) => {
      const { confirmPassword, password, ...values} = c.req.valid("json");

      if (confirmPassword !== password) {
        return c.json({ error: "Something went wrong!"}, 500);
      }

      // hash the password before send it to the db
      const hashedPassword = await bcrypt.hash(password, 10);

      // check if the email already exist.
      const existingUser = await getUserByEmail(values.email);

      if (existingUser) {
        return c.json({ error: "User with this email is already exist" }, 400);
      }

      try {
        await db
          .insert(users)
          .values({
            password: hashedPassword,
            ...values,
          })
      }
      catch (error) {
        console.error("Failed to register the user. Error:", error);
        return c.json({ error: "Failed to register the user" }, 400);
      }
      
      if (process.env.IS_EXTRA_AUTH_SERVICE_ENABLE === "true") {
        // Send verification token email
        const verificationToken = await generateVerificationToken(values.email);
        if (verificationToken.email) {
          await sendNewUserVerificationEmail(
            verificationToken.email,
            verificationToken.token,
          );
        }
        // TODO: register logs for sign-up.
        return c.json({ success: "Confirmation email sent!" });
      }
      else {
        // TODO: register logs for sign-up.
        return c.json({ success: "Registration success!" });
      }

    }
  )

  // new user verification.
  .patch(
    "/new-user-verification/:token",
    zValidator(
      "param",
      z.object({
        token: z.string().optional(),
      })
    ),
    async (c) => {
      const { token } = c.req.valid("param");
      if (!token) {
        return c.json({ error: "Missing token!" }, 404);
      }

      const existingToken = await getVerificationTokenByToken(token);
      if (!existingToken) {
        return c.json({ error: "Token does not exist!" }, 404);
      }

      const hasExpired = new Date(existingToken.expires) < new Date();
      if (hasExpired) {
        return c.json({ error: "Token has expired!" }, 400);
      }

      if (!existingToken.email) {
        return c.json({ error: "Invalid Token!" }, 400);
      }

      const existingUser = await getUserByEmail(existingToken.email);
      if (!existingUser) {
        return c.json({ error: "Email does not exist!" }, 404);
      }

      try {
        await db
          .update(users)
          .set({emailVerified: new Date()})
          .where(
            eq(users.id, existingUser.id),
          );

        await db
          .delete(verificationTokens)
          .where(
            and(
              eq(verificationTokens.email, existingUser.email),
              eq(verificationTokens.identifier, existingToken.identifier),
            ),
          );
      }
      catch (error) {
        console.error("Failed new user verification. Error:", error);
        return c.json({ error: "Something went wrong." }, 500);
      }

      // TODO: register logs for new verified user.
      return c.json({ success: "Email verified!" });
    }
  )

  // existing user verification.
  // changing email address.
  .patch(
    "/existing-user-verification/:token",
    zValidator(
      "param",
      z.object({
        token: z.string().optional(),
      })
    ),
    async (c) => {
      const { token } = c.req.valid("param");
      if (!token) {
        return c.json({ error: "Missing token!" }, 404);
      }

      const existingToken = await getExistingUserVerificationTokenByToken(token);
      if (!existingToken) {
        return c.json({ error: "Token does not exist!" }, 404);
      }

      const hasExpired = new Date(existingToken.expires) < new Date();
      if (hasExpired) {
        return c.json({ error: "Token has expired!" }, 400);
      }

      if (!existingToken.email || !existingToken.prevEmail) {
        return c.json({ error: "Invalid Token!" }, 400);
      }

      // check if the email is already in use.
      const existingUser = await getUserByEmail(existingToken.email);
      if (existingUser) {
        return c.json({ error: "Email already in use!" }, 404);
      }

      try {
        await db
          .update(users)
          .set({
              emailVerified: new Date(),
              email: existingToken.email,
            })
          .where(
            eq(users.email, existingToken.prevEmail),
        );

        await db
          .delete(verificationTokens)
          .where(
            eq(verificationTokens.identifier, existingToken.identifier),
          );
      }
      catch {
        return c.json({ error: "Something went wrong." }, 400);
      }

      const logUser = await getUserByEmail(existingToken.email);
      if (!logUser) {
        return c.json({ error: "Something went wrong." }, 400);
      }

      return c.json({ success: "Email verified!" });
    }
  )

  // reset password.
  .patch(
    "/reset-password",
    zValidator("json", ResetPasswordSchema),
    async (c) => {
      const { email } = c.req.valid("json");

      // check if the email already exist.
      const existingUser = await getUserByEmail(email);

      if (!existingUser) {
        return c.json({ error: "Email not found!" }, 404);
      }
      
      // Send password reset token via email.
      const passwordResetToken = await generatePasswordResetToken(email);
      await sendPasswordResetEmail(
        passwordResetToken.email,
        passwordResetToken.token,
      );

      // TODO: register logs for reset password.
      return c.json({ success: "Confirmation email sent!" });
    }
  )

  // new password.
  // currently not used in the app.
  // need to use the server action to hide the password.
  // TODO: find ways to hide the password using the API.
  .patch(
    "/new-password",
    zValidator("json", NewPasswordSchema),
    async (c) => {
      const { token, password, confirmPassword } = c.req.valid("json");

      // compare password and confirmPassword.
      if (password !== confirmPassword) {
        return c.json({ error: "Invalid fields!" }, 400);
      }

      // check the token.
      if (!token) {
        return c.json({ error: "Missing token!" }, 404);
      }

      const existingToken = await getPasswordResetTokenByToken(token);
      if (!existingToken) {
        return c.json({ error: "Invalid token!" }, 400);
      }

      const hasExpired = new Date(existingToken.expires) < new Date();
      if (hasExpired) {
        return c.json({ error: "Token has expired!" }, 400);
      }

      // check if the email is valid.
      const existingUser = await getUserByEmail(existingToken.email);
      if (!existingUser) {
        return c.json({ error: "Email not found!" }, 404);
      }
      
      // encrypt the password.
      const hashedPassword = await bcrypt.hash(password, 10);

      try {
        await db
          .update(users)
          .set({
            password: hashedPassword,
            loginAttempt: 0
          })
          .where(
            eq(users.id, existingUser.id),
          );
    
        await db
          .delete(passwordResetTokens)
          .where(
            and(
              eq(passwordResetTokens.email, existingUser.email),
              eq(passwordResetTokens.id, existingToken.id),
            ),
          );
      }
      catch (error) {
        console.error("New password update error. Error:", error);
        return c.json({ error: "Something went wrong." }, 400);
      }

      // TODO: register logs for new password.
      return c.json({ success: "Password updated!" });
    }
  )

export default app;
