
import { z } from "zod";
import { Hono } from "hono";
import bcrypt from "bcryptjs";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";
import { eq, desc, inArray, InferSelectModel } from "drizzle-orm";

import { generateExistingUserVerificationToken } from "@/features/authentication/utils/tokens/token-generator";
import { sendExistingUserVerificationEmail } from "@/features/authentication/mails/send-existing-user-verification-email";

import {
  users,
  UserRoleDB,
  UserStatusDB
} from "@/db/schema/users";
import { db } from "@/db/drizzle";
import { unstable_update } from "@/config/auth";
import { sessionMiddleware } from "@/config/session-middleware";

import { 
  getUserById,
  getUserByEmail
} from "../utils/user";
import { PersonalInfomationSchema } from "../schema";

const app = new Hono()

  // get user.
  .get(
    "/:id",
    zValidator("param", z.object({
      id: z.string().optional(),
    })),
    verifyAuth(),
    async (c) => {
      const { id } = c.req.valid("param");
      if (!id) {
        return c.json({ error: "Missing id" }, 400);
      }

      const [data] = await db
        .select()
        .from(users)
        .where(eq(users.id, id));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // get all users.
  .get(
    "/",
    verifyAuth(),
    async (c) => {
      const data = await db
        .select()
        .from(users)
        .orderBy(desc(users.createdAt));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // update user settings.
  .patch(
    "/user-settings",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", PersonalInfomationSchema),
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const dbCurrentUser = await getUserById(currentUserID);
      if (!dbCurrentUser) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const values = c.req.valid("json");

      // check the if email is valid.
      if (!values.email || !values.prevEmail) {
        return c.json({ error: "Something went wrong" }, 400);
      }

      const existingUser = await getUserByEmail(values.prevEmail);
      // name should always be defined.
      if (!existingUser || !existingUser.name) {
        return c.json({ error: "User does not exist" }, 400);
      }

      // backend check for role changing.
      // Check if the current user is trying to change the role without sufficient permissions.
      const isManagerOrUser = (["STORE_OWNER", "STORE_MANAGER", "DELIVERY_RIDER", "USER"] as (typeof dbCurrentUser.role)[])
        .includes(dbCurrentUser.role);
      const isTryingToChangeRole = existingUser.role !== values.role;

      if (isManagerOrUser && !dbCurrentUser.isSA && isTryingToChangeRole) {
        return c.json({ error: "You're not allowed to change the role!" }, 400);
      }

      // only specialize persons are allowed to use the app.
      if( !dbCurrentUser.isSA
          && ((values.role === UserRoleDB.SUPER_ADMIN 
              || values.role === UserRoleDB.ADMIN)
            && isTryingToChangeRole )
        )
      {
        return c.json({ error: "Only specialized members are allowed to change to this role!" }, 400);
      }

      // retain the Name if firstName, middleName and lastName is undefined.
      const namePartsChanged =
        (values.firstName !== undefined && values.firstName !== existingUser.firstName) ||
        (values.middleName !== undefined && values.middleName !== existingUser.middleName) ||
        (values.lastName !== undefined && values.lastName !== existingUser.lastName);

      if (namePartsChanged) {
        const middleInitial = values.middleName
          ? `${values.middleName.charAt(0).toUpperCase()}.`
          : undefined;

        const fullName = [values.firstName, middleInitial, values.lastName]
          .filter(Boolean)
          .join(" ");

        // Don't assign name if it's an empty string
        values.name = fullName.length > 0 ? fullName : existingUser.name;
      }
      else {
        values.name = existingUser.name;
      }

      if (existingUser.isOAuth) {
        values.email = undefined;
        values.prevEmail = undefined;
        values.password = undefined;
        values.newPassword = undefined;
        values.isTwoFactorEnabled = undefined;
      }

      // updating email address
      if ((values.email !== values.prevEmail) && values.email && values.prevEmail) {
        if (dbCurrentUser.role === UserRoleDB.SUPER_ADMIN || dbCurrentUser.isSA === true) {
          const CheckExistingUser = await getUserByEmail(values.email);
          if (CheckExistingUser && CheckExistingUser.id !== existingUser.id) {
            return c.json({ error: "Email already in use!" }, 401);
          }

          // generate verifacation token.
          const verificationToken = await generateExistingUserVerificationToken(
            values.email,
            values.prevEmail,
          );

          if (!verificationToken.email){
            return c.json({ error: "Missing email!" }, 400);
          }

          // send email verification.
          await sendExistingUserVerificationEmail(
            verificationToken.email,
            verificationToken.token,
          );

          return c.json({ success: "Verification email sent!" });
        }
        else {
          return c.json({ success: "You're not allowed to change the email!" });
        }
      }

      // check for new password.
      // changing password logic is only for the current user. 
      if (values.password && values.newPassword && dbCurrentUser.password) {
        const passwordsMatch = await bcrypt.compare(
          values.password,
          dbCurrentUser.password,
        );

        if (!passwordsMatch) {
          return c.json({ error: "Incorrect password!" }, 401);
        }

        const hashedPassword = await bcrypt.hash(
          values.newPassword,
          10,
        );
        values.password = hashedPassword;
        values.newPassword = undefined;
      }

      try {
        await db
          .update(users)
          .set({
            ...values,
          })
          .where(
            eq(users.id, existingUser.id),
          );
      }
      catch {
        return c.json({ error: "Something went wrong." }, 400);
      }

      const updatedUser = await getUserById(existingUser.id);
      if (!updatedUser) {
        return c.json({ error: "Something went wrong." }, 400);
      }

      if(existingUser.id === dbCurrentUser.id) {
        unstable_update({
          user: {
            name: updatedUser.name,
            email: updatedUser.email,
            isTwoFactorEnabled: updatedUser.isTwoFactorEnabled,
            role: updatedUser.role,
            image: updatedUser.image,
          }
        });
      }

      return c.json({ success: "Settings Updated!" });
    }
  )

  // change user status.
  .patch(
    "/change-user-status",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json",z.object({
      id: z.string(),
      status: z.enum([...Object.values(UserStatusDB)] as [string, ...string[]]),
    })),
    async (c) => {
      const { id, status } = c.req.valid("json");

      if (!id) {
        return c.json({ error: "Missing id" }, 404);
      }

      const existingUser = await getUserById(id);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }
      
      const currentRole = c.get("currentRole");
      const isSA = c.get("isSA");
      if (currentRole !== UserRoleDB.SUPER_ADMIN
        && currentRole !== UserRoleDB.ADMIN
      ) {
        if (!isSA) {
          return c.json({ error: "Unauthorized!" }, 401);
        }
      }

      if (status === existingUser.status) {
        return c.json({ success: "No updates needed." });
      }

      type DBUser = InferSelectModel<typeof users>;
      try {
        await db
          .update(users)
          .set({
            status: status as DBUser["status"],
          })
          .where(
            eq(users.id, existingUser.id),
          );

        return c.json({ success: `User ${existingUser.email} is updated.` });
      }
      catch {
        return c.json({ error: "Failed to update the user" }, 400);
      }
    }
  )

  // delete user.
  .delete(
    "/:id",
    verifyAuth(),
    sessionMiddleware,
    zValidator("param", z.object({
      id: z.string(),
    })),
    async (c) => {
      const { id } = c.req.valid("param");

      if (!id) {
        return c.json({ error: "Missing id" }, 404);
      }

      const existingUser = await getUserById(id);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const currentUserID = c.get("currentUserID");
      if (id === currentUserID) {
        return c.json({ error: "Unauthorized to delete your own account!" }, 401);
      }

      const currentRole = c.get("currentRole");
      const isSA = c.get("isSA");
      if (currentRole !== UserRoleDB.SUPER_ADMIN) {
        if (!isSA) {
          return c.json({ error: "Unauthorized!" }, 401);
        }
      }

      try {
        await db
          .delete(users)
          .where(
            eq(users.id, id)
          );

        return c.json({
          success: `User ${existingUser.email} is deleted.`,
          id
        });
      }
      catch (error) {
        return c.json({ error: "Failed to delete a user" }, 400);
      }
    }
  )

  // bulk delete.
  // as for the common practice in real world, we use post request to perform bulk delete.
  .post(
    "/bulk-delete",
    verifyAuth(),
    sessionMiddleware,
    zValidator(
      "json",
      z.object({
        ids: z.array(z.string()),
      })
    ),
    async (c) => {
      const { ids } = c.req.valid("json");

      if (ids.length === 0) {
        return c.json({ error: "No user IDs provided." }, 400);
      }

      const currentRole = c.get("currentRole");
      const isSA = c.get("isSA");
      if (currentRole !== UserRoleDB.SUPER_ADMIN) {
        if (!isSA) {
          return c.json({ error: "Unauthorized!" }, 401);
        }
      }

      const currentUserID = c.get("currentUserID");

      try {
        // Prevent deleting self
        const filteredIds = ids.filter((id) => id !== currentUserID);
        if (filteredIds.length !== ids.length) {
          return c.json({ error: "You cannot delete your own account." }, 401);
        }

        // Fetch all matching users
        const usersToDelete = await db
          .select({ id: users.id, email: users.email })
          .from(users)
          .where(inArray(users.id, filteredIds));

        if (usersToDelete.length === 0) {
          return c.json({ error: "No valid users found to delete." }, 404);
        }

        const deletedIds = usersToDelete.map((u) => u.id);
        await db.delete(users)
          .where(
            inArray(users.id, deletedIds)
          )

        return c.json({ success: "Users are deleted!" });
      }
      catch (error) {
        console.error("Failed to delete users. Error: ", error);
        return c.json({ error: "Failed to delete users" }, 400);
      }
    },
  )

export default app;