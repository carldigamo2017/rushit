import { z } from "zod";
import { Hono } from "hono";
import { verifyAuth } from "@hono/auth-js";
import { zValidator } from "@hono/zod-validator";
import { eq, desc, and, inArray } from "drizzle-orm";

import {
  getUserById,
} from "@/features/users/utils/user";

import {
  items,
  carts,
  transactions,
  transactionItems 
} from "@/db/schema/stores";
import { db } from "@/db/drizzle";
import { users } from "@/db/schema/users";
import { sessionMiddleware } from "@/config/session-middleware";

import {
  TransactionsSchema,
  UpdataPaymentMethodSchema,
  UpdateDeliveryStatusSchema,
  UpdataTransactionsStatusSchema,
} from "../schema";
// import { getCartItemByItemId } from "../utils/carts";

const app = new Hono()

  // get transaction.
  .get(
    "/:id",
    verifyAuth(),
    sessionMiddleware,
    zValidator("param", z.object({
      id: z.coerce.number(),
    })),
    async (c) => {
      const { id } = c.req.valid("param");
      if (!id ) {
        return c.json({ error: "Missing id" }, 400);
      }
      
      const [data] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, id));
      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data })
    }
  )

  // get all transactions.
  .get(
    "/",
    verifyAuth(),
    sessionMiddleware,
    async (c) => {
      const data = await db
        .select({
          id:             transactions.id,
          userId:         transactions.userId,
          storeId:        transactions.storeId,
          totalAmount:    transactions.totalAmount,
          status:         transactions.status,
          paymentMethod:  transactions.paymentMethod,
          deliveryStatus: transactions.deliveryStatus,
          createdAt:      transactions.createdAt,
          updatedAt:      transactions.updatedAt,

          customerName:   users.name,
          customerEmail:  users.email,
          customerImage:  users.image,
        })
        .from(transactions)
        .leftJoin(users, eq(users.id, transactions.userId))
        .orderBy(desc(transactions.createdAt));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }
      return c.json({ data })
    }
  )

  // create transaction
  .post(
    "/create",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", TransactionsSchema),
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { userId, storeId, totalAmount, ...values } = c.req.valid("json");
      if (currentUserID !== userId ) {
        return c.json({ error: "Ivalid operation!" }, 401);
      }

      try {
        console.log("1️. Create main transaction record")
        // 1️. Create main transaction record
        const [transactionData] = await db
          .insert(transactions)
          .values({
            userId,
            storeId,
            totalAmount,
            ...values
          }).$returningId();
        
        const transactionId = transactionData.id;
        
        console.log("2. cart items.")
        // 2. cart items.
        const cartItemsToDelete = await db
          .select({
            id:           carts.id,
            userId:       carts.userId,
            itemId:       carts.itemId,
            quantity:     carts.quantity,
            createdAt:    carts.createdAt,
            updatedAt:    carts.updatedAt,
            pricePerItem: items.price,
          })
          .from(carts)
          .where(eq(carts.userId, userId))
          .leftJoin(items, eq(items.id, carts.itemId))
          .orderBy(desc(carts.createdAt));

        if (cartItemsToDelete.length === 0) {
          return c.json({ error: "No valid items found." }, 404);
        }

        // 3. Insert all cart items into transactionItems.
        const transactionItemsData = cartItemsToDelete.map((cartItem) => ({
          transactionId,
          itemId: cartItem.itemId,
          quantity: cartItem.quantity,
          priceAtPurchase: (cartItem.pricePerItem ?? 0) * cartItem.quantity,
        }));

        await db.insert(transactionItems).values(transactionItemsData);

        // 4. delete cartItems
        const deletedIds = cartItemsToDelete.map((u) => u.id);
        await db.delete(carts)
          .where(
            inArray(carts.id, deletedIds)
        )

        return c.json({ success: `Checked-out successfully.`});
      }
      catch {
        return c.json({ error: "Failed to create transaction!" }, 400);
      }
    }
  )

  // update transaction.
  .patch(
    "/update-status",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", UpdataTransactionsStatusSchema),
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { id, status } = c.req.valid("json");
      if (!id) {
        return c.json({ error: "Missing necessary information!" }, 401);
      }

      try {
        await db
          .update(transactions)
          .set({
            status,
          })
          .where(
            eq(transactions.id, id),
          );
        
        return c.json({
          success: `Transaction is updated!`,
          id: id
        });

      }
      catch {
        return c.json({ error: "Failed to update Transaction" }, 400);
      }
    }
  )

  // update UpdateDeliveryStatus.
  .patch(
    "/update-delivery-status",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", UpdateDeliveryStatusSchema),
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { id, deliveryStatus } = c.req.valid("json");
      if (!id) {
        return c.json({ error: "Missing necessary information!" }, 401);
      }

      try {
        await db
          .update(transactions)
          .set({
            deliveryStatus,
          })
          .where(
            eq(transactions.id, id),
          );
        
        return c.json({
          success: `Transaction is updated!`,
          id: id
        });

      }
      catch {
        return c.json({ error: "Failed to update Transaction" }, 400);
      }
    }
  )

  // update UpdataPaymentMethod.
  .patch(
    "/update-payment-method",
    verifyAuth(),
    sessionMiddleware,
    zValidator("json", UpdataPaymentMethodSchema),
    async (c) => {
      const currentUserID = c.get("currentUserID");
      const existingUser = await getUserById(currentUserID);
      if (!existingUser) {
        return c.json({ error: "User does not exist!" }, 404);
      }

      const { id, paymentMethod } = c.req.valid("json");
      if (!id) {
        return c.json({ error: "Missing necessary information!" }, 401);
      }

      try {
        await db
          .update(transactions)
          .set({
            paymentMethod,
          })
          .where(
            eq(transactions.id, id),
          );
        
        return c.json({
          success: `Transaction is updated!`,
          id: id
        });

      }
      catch {
        return c.json({ error: "Failed to update Transaction" }, 400);
      }
    }
  )

  // delete transaction.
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
          .delete(transactions)
          .where(
            eq(transactions.id, id)
          );

        return c.json({
          success: `Transaction is deleted.`,
          id
        });
      }
      catch (error) {
        return c.json({ error: "Failed to delete a transaction" }, 400);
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
        return c.json({ error: "No transaction IDs provided." }, 400);
      }

      const currentRole = c.get("currentRole");
      const isAllowed = (["SUPER_ADMIN", "ADMIN", "STORE_OWNER"] as (typeof currentRole)[])
        .includes(currentRole);
      if (!isAllowed) {
        return c.json({ error: "Unauthorized!" }, 401);
      }

      try {
        const transactionsToDelete = await db
          .select({ id: transactions.id })
          .from(transactions)
          .where(inArray(transactions.id, ids));

        if (transactionsToDelete.length === 0) {
          return c.json({ error: "No valid transactions found to delete." }, 404);
        }

        const deletedIds = transactionsToDelete.map((u) => u.id);
        await db.delete(transactions)
          .where(
            inArray(transactions.id, deletedIds)
          )

        return c.json({ success: "Transactions are successfully deleted!" });
      }
      catch (error) {
        console.error("Failed to delete transactions. Error: ", error);
        return c.json({ error: "Failed to delete transactions" }, 400);
      }
    },
  )
export default app;