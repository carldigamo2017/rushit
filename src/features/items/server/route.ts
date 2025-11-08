import { z } from "zod";
import { Hono } from "hono";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";
import { eq, desc, and } from "drizzle-orm";

import {
  getUserById,
} from "@/features/users/utils/user";
import { getStoreById, getStoreBySlug } from "@/features/stores/utils/stores";

import { db } from "@/db/drizzle";
import { items } from "@/db/schema/stores";
import { sessionMiddleware } from "@/config/session-middleware";

import { ItemSchema } from "../schema";
import { getItemById } from "../utils/items";

// import { getRoleChangeRequestsById } from "../utils/roleChangeRequest";

const app = new Hono()

  // get item.
  .get(
    "/:storeSlug/:id",
    verifyAuth(),
    sessionMiddleware,
    zValidator("param", z.object({
      id: z.coerce.number(),
      storeSlug: z.string(),
    })),
    async (c) => {
      const { id, storeSlug } = c.req.valid("param");
      if (!id || !storeSlug) {
        return c.json({ error: "Missing id" }, 400);
      }
  
      const existingStore = await getStoreBySlug(storeSlug);
      if (!existingStore) {
        return c.json({ error: `Store slug "${storeSlug}" does not exist!` }, 401);
      }
      
      const [data] = await db
        .select()
        .from(items)
        .where(and(
          eq(items.id, id),
          eq(items.storeId, existingStore.id),
        ));
      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // get all items of the current store.
  .get(
    "/:storeSlug",
    verifyAuth(),
    sessionMiddleware,
    zValidator("param", z.object({
      storeSlug: z.string(),
    })),
    async (c) => {
      const { storeSlug } = c.req.valid("param");
      if (!storeSlug) {
        return c.json({ error: "Missing id" }, 400);
      }

      const existingStore = await getStoreBySlug(storeSlug);
      if (!existingStore) {
        return c.json({ error: `Store slug "${storeSlug}" does not exist!` }, 401);
      }
      const data = await db
        .select()
        .from(items)
        .where(eq(items.storeId, existingStore.id))
        .orderBy(desc(items.createdAt));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // create item.
  .post(
    "/create",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", ItemSchema),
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

      const { storeId, name, description, image, price, quantity } = c.req.valid("json");
      // const { confirmPassword, password, ...values} = c.req.valid("json");
      if (!price || !quantity ) {
        return c.json({ error: "Missing necessary information!" }, 401);
      }

      const existingStore = await getStoreById(storeId);
      if (!existingStore) {
        return c.json({ error: `Store does not exist!` }, 401);
      }

      try {
        const [itemData] = await db
          .insert(items)
          .values({
            storeId,
            name,
            description,
            image,
            price: Number(price),
            quantity: Number(quantity),
          }).$returningId();

        return c.json({ success: `Item ` + itemData.id + ` is successfully created!`});
      }
      catch {
        return c.json({ error: "Failed to create an item" }, 400);
      }
    }
  )

  // update store.
  // .patch(
  //   "/update",
  //   verifyAuth(),
  //   sessionMiddleware,
  //   zValidator("json", StoreSchema),
  //   async (c) => {
  //     const currentRole = c.get("currentRole");

  //     const isAllowed = (["SUPER_ADMIN", "ADMIN", "STORE_OWNER"] as (typeof currentRole)[])
  //       .includes(currentRole);
  //     if (!isAllowed) {
  //       return c.json({ error: "Unauthorized!" }, 401);
  //     }

  //     const currentUserID = c.get("currentUserID");
  //     const existingUser = await getUserById(currentUserID);
  //     if (!existingUser) {
  //       return c.json({ error: "User does not exist!" }, 404);
  //     }

  //     const { id, name, slug, contactNo, address, image } = c.req.valid("json");

  //     if (!name || !slug || !id) {
  //       return c.json({ error: "Missing necessary information!" }, 401);
  //     }

  //     // Reserved slug check
  //     if (RESERVED_SLUGS.includes(slug.toLowerCase())) {
  //       return c.json({ error: `Workspace slug "${slug}" is reserved and cannot be used.`}, 401);
  //     }

  //     const existingStore = await getStoreById(id);
  //     if (!existingStore) {
  //       return c.json({ error: `Store slug "${slug}" does not exist!` }, 401);
  //     }

  //     try {
  //       await db
  //         .update(stores)
  //         .set({
  //           name,
  //           slug,
  //           contactNo,
  //           address,
  //           image,
  //           storeOwnerId: currentUserID,
  //         })
  //         .where(
  //           eq(stores.id, id),
  //         );
        
  //       const newStore = await getStoreById(id);
  //       if (!newStore) {
  //         return c.json({ error: "Failed to update store" }, 400);
  //       }
  //       return c.json({
  //         success: `Store ` + newStore.slug + ` is successfully updated!`,
  //         id: id
  //       });

  //     }
  //     catch {
  //       return c.json({ error: "Failed to update store" }, 400);
  //     }
  //   }
  // )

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

      const existingStore = await getItemById(id);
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
          .delete(items)
          .where(
            eq(items.id, id)
          );

        return c.json({
          success: `Item is deleted.`,
          id
        });
      }
      catch (error) {
        return c.json({ error: "Failed to delete an item" }, 400);
      }
    }
  )
  
  // bulk delete.
  // as for the common practice in real world, we use post request to perform bulk delete.
  // .post(
  //   "/bulk-delete",
  //   verifyAuth(),
  //   sessionMiddleware,
  //   zValidator(
  //     "json",
  //     z.object({
  //       ids: z.array(z.number()),
  //     })
  //   ),
  //   async (c) => {
  //     const { ids } = c.req.valid("json");

  //     if (ids.length === 0) {
  //       return c.json({ error: "No role change request IDs provided." }, 400);
  //     }

  //     const currentRole = c.get("currentRole");
  //     const isAllowed = (["SUPER_ADMIN", "ADMIN", "STORE_OWNER"] as (typeof currentRole)[])
  //       .includes(currentRole);
  //     if (!isAllowed) {
  //       return c.json({ error: "Unauthorized!" }, 401);
  //     }

  //     try {
  //       const storesToDelete = await db
  //         .select({ id: stores.id })
  //         .from(stores)
  //         .where(inArray(stores.id, ids));

  //       if (storesToDelete.length === 0) {
  //         return c.json({ error: "No valid stores found to delete." }, 404);
  //       }

  //       const deletedIds = storesToDelete.map((u) => u.id);
  //       await db.delete(stores)
  //         .where(
  //           inArray(stores.id, deletedIds)
  //         )

  //       return c.json({ success: "Stores are successfully deleted!" });
  //     }
  //     catch (error) {
  //       console.error("Failed to delete stores. Error: ", error);
  //       return c.json({ error: "Failed to delete stores" }, 400);
  //     }
  //   },
  // )
export default app;