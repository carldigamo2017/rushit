import { z } from "zod";
import { Hono } from "hono";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";
import { eq, desc, and } from "drizzle-orm";

import {
  getUserById,
} from "@/features/users/utils/user";

import { db } from "@/db/drizzle";
import { carts, items, transactions, transactionItems } from "@/db/schema/stores";
import { sessionMiddleware } from "@/config/session-middleware";

import { CartSchema } from "../schema";
// import { getCartItemByItemId } from "../utils/carts";

const app = new Hono()

  // get all transactionItems.
  .get(
    "/",
    verifyAuth(),
    sessionMiddleware,
    async (c) => {
      const data = await db
        .select({
          id:               transactionItems.id,
          transactionId:    transactionItems.transactionId,
          itemId:           transactionItems.itemId,
          quantity:         transactionItems.quantity,
          priceAtPurchase:  transactionItems.priceAtPurchase,
          createdAt:        transactionItems.createdAt,
          updatedAt:        transactionItems.updatedAt,

          itemImage:        items.image,
          itemName:         items.name,
        })
        .from(transactionItems)
        .leftJoin(items, eq(transactionItems.itemId, items.id))
        .orderBy(desc(transactionItems.createdAt));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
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
  

export default app;