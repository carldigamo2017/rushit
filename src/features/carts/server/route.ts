import { z } from "zod";
import { Hono } from "hono";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";
import { eq, desc, and } from "drizzle-orm";

import {
  getUserById,
} from "@/features/users/utils/user";

import { db } from "@/db/drizzle";
import { carts, items } from "@/db/schema/stores";
import { sessionMiddleware } from "@/config/session-middleware";

import { CartSchema } from "../schema";
import { getCartItemByItemId } from "../utils/carts";


const app = new Hono()

  // get item.
  // .get(
  //   "/:id",
  //   verifyAuth(),
  //   sessionMiddleware,
  //   zValidator("param", z.object({
  //     id: z.string,
  //   })),
  //   async (c) => {
  //     const { id} = c.req.valid("param");
  //     if (!id ) {
  //       return c.json({ error: "Missing id" }, 400);
  //     }
  
  //     const existingStore = await getStoreBySlug(storeSlug);
  //     if (!existingStore) {
  //       return c.json({ error: `Store slug "${storeSlug}" does not exist!` }, 401);
  //     }
      
  //     const [data] = await db
  //       .select()
  //       .from(carts)
  //       .where(and(
  //         eq(items.id, id),
  //         eq(items.storeId, existingStore.id),
  //       ));
  //     if (!data) {
  //       return c.json({ error: "Not found" }, 404);
  //     }

  //     return c.json({ data })
  //   }
  // )

  // get all items of the current store.
  .get(
    "/",
    verifyAuth(),
    sessionMiddleware,
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const data = await db
        .select({
          id:         carts.id,
          userId:     carts.userId,
          itemId:     carts.itemId,
          quantity:   carts.quantity,
          createdAt:  carts.createdAt,
          updatedAt:  carts.updatedAt,

          image:      items.image,
          name:       items.name,
          price:      items.price,
          storeId:    items.storeId,
        })
        .from(carts)
        .where(eq(carts.userId, currentUserID))
        .leftJoin(items, eq(carts.itemId, items.id))
        .orderBy(desc(carts.createdAt));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // add to cart.
  .post(
    "/add",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", CartSchema),
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { userId, itemId, quantity } = c.req.valid("json");
      // const exitingCartItem = await getCartItemByItemId(itemId, userId);
      // if (exitingCartItem) {
      //   return c.json({ error: `Item ${itemId} already exist on the cart.` }, 401);
      // }

      if (currentUserID !== userId ) {
        return c.json({ error: "Ivalid operation!" }, 401);
      }

      try {
        const [itemData] = await db
          .insert(carts)
          .values({
            userId,
            itemId,
            quantity: Number(quantity),
          }).$returningId();

        return c.json({ success: `Item ` + itemData.id + ` is successfully added to Cart!`});
      }
      catch {
        return c.json({ error: "Failed to add an item to cart!" }, 400);
      }
    }
  )

  // update cart.
  .patch(
    "/update",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", CartSchema),
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { id, userId, itemId, quantity } = c.req.valid("json");
      if (!id) {
        return c.json({ error: "Missing necessary information!" }, 401);
      }

      if (currentUserID !== userId ) {
        return c.json({ error: "Ivalid operation!" }, 401);
      }

      try {
        await db
          .update(carts)
          .set({
            quantity: Number(quantity),
          })
          .where(and(
            eq(carts.id, id),
            eq(carts.userId, userId),
            eq(carts.itemId, itemId),
          ));
        
        return c.json({
          success: `Cart item is successfully updated!`,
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

      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      try {
        await db
          .delete(carts)
          .where(
            eq(carts.id, id)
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