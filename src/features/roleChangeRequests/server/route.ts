import { z } from "zod";
import { Hono } from "hono";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";
import { eq, desc, inArray, InferSelectModel } from "drizzle-orm";

import { getUserById } from "@/features/users/utils/user";

import {
  users,
  UserRoleDB,
  RequestStatusDB,
  userRoleChangeRequests,
} from "@/db/schema/users";
import { db } from "@/db/drizzle";
import { unstable_update } from "@/config/auth";
import { sessionMiddleware } from "@/config/session-middleware";

import { getRoleChangeRequestsById } from "../utils/roleChangeRequest";

const app = new Hono()

  // get role change request.
  .get(
    "/:id",
    verifyAuth(),
    sessionMiddleware,
    zValidator("param", z.object({
      id: z.coerce.number().optional(),
    })),
    async (c) => {
      const { id } = c.req.valid("param");
      if (!id) {
        return c.json({ error: "Missing id" }, 400);
      }

      const currentRole = c.get("currentRole");
      if (currentRole !== UserRoleDB.SUPER_ADMIN
        && currentRole !== UserRoleDB.ADMIN
      ) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      const [data] = await db
        .select({
          id: userRoleChangeRequests.id,
          userId: userRoleChangeRequests.userId,
          role: userRoleChangeRequests.role,
          requestStatus: userRoleChangeRequests.requestStatus,
          description: userRoleChangeRequests.description,
          reason: userRoleChangeRequests.reason,
          createdAt: userRoleChangeRequests.createdAt,
          updatedAt: userRoleChangeRequests.updatedAt,

          // Select user info
          name: users.name,
          image: users.image,
          email: users.email,
        })
        .from(userRoleChangeRequests)
        .leftJoin(users, eq(userRoleChangeRequests.userId, users.id))
        .where(eq(userRoleChangeRequests.id, id));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // get all user role change requests.
  .get(
    "/",
    verifyAuth(),
    sessionMiddleware,
    async (c) => {
      const currentRole = c.get("currentRole");
      if (currentRole !== UserRoleDB.SUPER_ADMIN
        && currentRole !== UserRoleDB.ADMIN
      ) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      const data = await db
        .select({
          id: userRoleChangeRequests.id,
          userId: userRoleChangeRequests.userId,
          role: userRoleChangeRequests.role,
          requestStatus: userRoleChangeRequests.requestStatus,
          description: userRoleChangeRequests.description,
          reason: userRoleChangeRequests.reason,
          createdAt: userRoleChangeRequests.createdAt,
          updatedAt: userRoleChangeRequests.updatedAt,

          // Select user info
          name: users.name,
          image: users.image,
          email: users.email,
        })
        .from(userRoleChangeRequests)
        .leftJoin(users, eq(userRoleChangeRequests.userId, users.id))
        .orderBy(desc(userRoleChangeRequests.createdAt));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // request role change.
  .post(
    "/newRoleChangeRequest",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json",z.object({
      userId: z.string(),
      role: z.enum([...Object.values(UserRoleDB)] as [string, ...string[]]),
      description: z.string().nullable(),
    })),
    async (c) => {
      const { userId, role, description } = c.req.valid("json");

      if (!userId) {
        return c.json({ error: "Missing id" }, 404);
      }

      const existingUser = await getUserById(userId);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }
      
      const currentRole = c.get("currentRole");
      if (currentRole === role) {
        return c.json({ error: "Role change is not needed" }, 400);
      }

      type DBRequestUserRole = InferSelectModel<typeof userRoleChangeRequests>;
      try {
        await db
          .insert(userRoleChangeRequests)
          .values({
            userId,
            role: role as DBRequestUserRole["role"],
            description,
          })
        
        // await db
        //   .update(users)
        //   .set({
        //     status: "PENDING",
        //   })
        //   .where(
        //     eq(users.id, existingUser.id),
        //   );

        return c.json({ success: `Change request is sent.` });
      }
      catch {
        return c.json({ error: "Failed to create role change request" }, 400);
      }
    }
  )

  // update role change request.
  .patch(
    "/update-role-change-request",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json",z.object({
      id: z.coerce.number(),
      status: z.enum([...Object.values(RequestStatusDB)] as [string, ...string[]]),
    })),
    async (c) => {
      const { id, status } = c.req.valid("json");
      
      if (!id) {
        return c.json({ error: "Missing id" }, 404);
      }

      const currentRole = c.get("currentRole");
      if (currentRole !== UserRoleDB.SUPER_ADMIN
        && currentRole !== UserRoleDB.ADMIN
      ) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      const existingRoleChangeRequests = await getRoleChangeRequestsById(id);
      if (!existingRoleChangeRequests) {
        return c.json({ error: "Role change requests does not exist!" }, 404);
      }
      
      const existingUser = await getUserById(existingRoleChangeRequests.userId);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      if (existingRoleChangeRequests.role === existingUser.role) {
        return c.json({ success: "No updates needed." });
      }

      let updatedRole = existingRoleChangeRequests.role;
      let approved = false;
      if (status === "COMPLETED") {
        approved = true;
      }
      else {
        updatedRole = existingUser.role;
      }
      
      type DBUser = InferSelectModel<typeof users>;
      type DBRoleChangeRequests = InferSelectModel<typeof userRoleChangeRequests>;
      try {
        await db
          .update(userRoleChangeRequests)
          .set({
            requestStatus: status as DBRoleChangeRequests["requestStatus"],
          })
          .where(
            eq(userRoleChangeRequests.id, existingRoleChangeRequests.id),
          );
        
        if (approved) {
          await db
            .update(users)
            .set({
              role: updatedRole as DBUser["role"],
            })
            .where(
              eq(users.id, existingUser.id),
            );

          const currentUserID = c.get("currentUserID");
          if(existingUser.id === currentUserID) {
            unstable_update({
              user: {
                name: existingUser.name,
                email: existingUser.email,
                isTwoFactorEnabled: existingUser.isTwoFactorEnabled,
                role: updatedRole,
                image: existingUser.image,
              }
            });
          }
        }

        return c.json({
          success: `Role change request is updated.`,
          id: String(existingRoleChangeRequests.id)
        });
      }
      catch {
        return c.json({ error: "Failed to update the role change request" }, 400);
      }
    }
  )

  // delete role change request.
  .delete(
    "/:id",
    verifyAuth(),
    sessionMiddleware,
    zValidator("param", z.object({
      id: z.coerce.number(),
    })),
    async (c) => {
      const { id } = c.req.valid("param");

      if (!id) {
        return c.json({ error: "Missing id" }, 404);
      }

      const existingRoleChangeRequests = await getRoleChangeRequestsById(id);
      if (!existingRoleChangeRequests) {
        return c.json({ error: "Role change requests does not exist!" }, 404);
      }

      const currentRole = c.get("currentRole");
      if (currentRole !== UserRoleDB.SUPER_ADMIN
        && currentRole !== UserRoleDB.ADMIN
      ) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      try {
        await db
          .delete(userRoleChangeRequests)
          .where(
            eq(userRoleChangeRequests.id, id)
          );

        return c.json({
          success: `Role change request is deleted.`,
          id
        });
      }
      catch (error) {
        return c.json({ error: "Failed to delete a role change request" }, 400);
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
        ids: z.array(z.number()),
      })
    ),
    async (c) => {
      const { ids } = c.req.valid("json");

      if (ids.length === 0) {
        return c.json({ error: "No role change request IDs provided." }, 400);
      }

      const currentRole = c.get("currentRole");
      if (currentRole !== UserRoleDB.SUPER_ADMIN
        && currentRole !== UserRoleDB.ADMIN
      ) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      try {
        const roleChangeRequestsToDelete = await db
          .select({ id: userRoleChangeRequests.id })
          .from(userRoleChangeRequests)
          .where(inArray(userRoleChangeRequests.id, ids));

        if (roleChangeRequestsToDelete.length === 0) {
          return c.json({ error: "No valid requests found to delete." }, 404);
        }

        const deletedIds = roleChangeRequestsToDelete.map((u) => u.id);
        await db.delete(userRoleChangeRequests)
          .where(
            inArray(userRoleChangeRequests.id, deletedIds)
          )

        return c.json({ success: "Job/Opportunities request are deleted!" });
      }
      catch (error) {
        console.error("Failed to delete request. Error: ", error);
        return c.json({ error: "Failed to delete request" }, 400);
      }
    },
  )

export default app;