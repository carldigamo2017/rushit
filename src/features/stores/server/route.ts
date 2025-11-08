import { z } from "zod";
import { Hono } from "hono";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";
import { eq, desc, inArray } from "drizzle-orm";

import {
  getUserById,
} from "@/features/users/utils/user";

import { db } from "@/db/drizzle";
import { users } from "@/db/schema/users";
import { stores } from "@/db/schema/stores";
import { RESERVED_SLUGS } from "@/constants/reserved-slugs";
import { sessionMiddleware } from "@/config/session-middleware";

import { StoreSchema } from "../schema";
import { getStoreById, getStoreBySlug } from "../utils/stores";

// import { getRoleChangeRequestsById } from "../utils/roleChangeRequest";

const app = new Hono()

  // get store.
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

      const [data] = await db
        .select({
          id:               stores.id,
          name:             stores.name,
          slug:             stores.slug,
          contactNo:        stores.contactNo,
          address:          stores.address,
          image:            stores.image,
          storeOwnerId:     stores.storeOwnerId,
          createdAt:        stores.createdAt,
          updatedAt:        stores.updatedAt,

          storeOwnerName:   users.name,
          storeOwnerEmail:  users.email,
          storeOwnerImage:  users.image,
        })
        .from(stores)
        .leftJoin(users, eq(stores.storeOwnerId, users.id))
        .where(eq(stores.id, id));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // get all stores.
  .get(
    "/",
    verifyAuth(),
    sessionMiddleware,
    async (c) => {
      const data = await db
        .select({
          id:               stores.id,
          name:             stores.name,
          slug:             stores.slug,
          contactNo:        stores.contactNo,
          address:          stores.address,
          image:            stores.image,
          storeOwnerId:     stores.storeOwnerId,
          createdAt:        stores.createdAt,
          updatedAt:        stores.updatedAt,

          storeOwnerName:   users.name,
          storeOwnerEmail:  users.email,
          storeOwnerImage:  users.image,
        })
        .from(stores)
        .leftJoin(users, eq(stores.storeOwnerId, users.id))
        .orderBy(desc(stores.createdAt));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // create store.
  .post(
    "/create",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", StoreSchema),
    async (c) => {
      const currentRole = c.get("currentRole");

      const isAllowed = (["SUPER_ADMIN", "ADMIN", "STORE_OWNER"] as (typeof currentRole)[])
        .includes(currentRole);
      if (!isAllowed) {
        return c.json({ error: "Unauthorized!" }, 401);
      }
      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { name, slug, contactNo, address, image } = c.req.valid("json");

      if (!name || !slug) {
        return c.json({ error: "Missing necessary information!" }, 401);
      }

      // Reserved slug check
      if (RESERVED_SLUGS.includes(slug.toLowerCase())) {
        return c.json({ error: `Workspace slug "${slug}" is reserved and cannot be used.`}, 401);
      }

      const existingStore = await getStoreBySlug(slug);
      if (existingStore) {
        return c.json({ error: `Store slug "${slug}" already exist!` }, 401);
      }

      try {
        const [storeData] = await db
          .insert(stores)
          .values({
            name,
            slug,
            contactNo,
            address,
            image,
            storeOwnerId: currentUserID,
          }).$returningId();
        
        const newStore = await getStoreById(storeData.id);
        if (!newStore) {
          return c.json({ error: "Failed to create a store" }, 400);
        }
        
        return c.json({ success: `Store ` + newStore.slug + ` is successfully created!`});
      }
      catch {
        return c.json({ error: "Failed to create a store" }, 400);
      }
    }
  )

  // update store.
  .patch(
    "/update",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", StoreSchema),
    async (c) => {
      const currentRole = c.get("currentRole");

      const isAllowed = (["SUPER_ADMIN", "ADMIN", "STORE_OWNER"] as (typeof currentRole)[])
        .includes(currentRole);
      if (!isAllowed) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { id, name, slug, contactNo, address, image } = c.req.valid("json");

      if (!name || !slug || !id) {
        return c.json({ error: "Missing necessary information!" }, 401);
      }

      // Reserved slug check
      if (RESERVED_SLUGS.includes(slug.toLowerCase())) {
        return c.json({ error: `Workspace slug "${slug}" is reserved and cannot be used.`}, 401);
      }

      const existingStore = await getStoreById(id);
      if (!existingStore) {
        return c.json({ error: `Store slug "${slug}" does not exist!` }, 401);
      }

      try {
        await db
          .update(stores)
          .set({
            name,
            slug,
            contactNo,
            address,
            image,
            storeOwnerId: currentUserID,
          })
          .where(
            eq(stores.id, id),
          );
        
        const newStore = await getStoreById(id);
        if (!newStore) {
          return c.json({ error: "Failed to update store" }, 400);
        }
        return c.json({
          success: `Store ` + newStore.slug + ` is successfully updated!`,
          id: id
        });

      }
      catch {
        return c.json({ error: "Failed to update store" }, 400);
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

      const existingStore = await getStoreById(id);
      if (!existingStore) {
        return c.json({ error: "Store does not exist!" }, 404);
      }

      const currentRole = c.get("currentRole");
      const isAllowed = (["SUPER_ADMIN", "ADMIN", "STORE_OWNER"] as (typeof currentRole)[])
        .includes(currentRole);
      if (!isAllowed) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      try {
        await db
          .delete(stores)
          .where(
            eq(stores.id, id)
          );

        return c.json({
          success: `Store is deleted.`,
          id
        });
      }
      catch (error) {
        return c.json({ error: "Failed to delete a store" }, 400);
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
      const isAllowed = (["SUPER_ADMIN", "ADMIN", "STORE_OWNER"] as (typeof currentRole)[])
        .includes(currentRole);
      if (!isAllowed) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      try {
        const storesToDelete = await db
          .select({ id: stores.id })
          .from(stores)
          .where(inArray(stores.id, ids));

        if (storesToDelete.length === 0) {
          return c.json({ error: "No valid stores found to delete." }, 404);
        }

        const deletedIds = storesToDelete.map((u) => u.id);
        await db.delete(stores)
          .where(
            inArray(stores.id, deletedIds)
          )

        return c.json({ success: "Stores are successfully deleted!" });
      }
      catch (error) {
        console.error("Failed to delete stores. Error: ", error);
        return c.json({ error: "Failed to delete stores" }, 400);
      }
    },
  )
export default app;