
import {
  int,
  json,
  varchar,
  timestamp,
  mysqlEnum,
  mysqlTable,
  primaryKey,
} from "drizzle-orm/mysql-core";
import { users } from "./users";

export const stores = mysqlTable("stores", {
  id:                 int("id").autoincrement().primaryKey(),
  name:               varchar("name", { length: 255 }).notNull(),
  slug:               varchar("slug", { length: 255 }).notNull().unique(),

  contactNo:          varchar("contactNo", { length: 100 }),
  address:            varchar("address", { length: 500 }),
  image:              varchar("image", { length: 255 }),

  storeOwnerId:       varchar("storeOwnerId", { length: 255 })
                        .notNull()
                        .references(() => users.id, { onDelete: "cascade" }),

  createdAt:          timestamp("created_at").defaultNow().notNull(),
  updatedAt:          timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
});

export const items = mysqlTable("items", {
  id:                 int("id").autoincrement().primaryKey(),
  storeId:            int("storeId")
                        .notNull()
                        .references(() => stores.id, { onDelete: "cascade" }),

  name:               varchar("name", { length: 255 }).notNull(),
  description:        varchar("description", { length: 500 }),
  image:              varchar("image", { length: 255 }),

  price:              int("price").notNull().default(0),
  quantity:           int("quantity").notNull().default(0),

  createdAt:          timestamp("created_at").defaultNow().notNull(),
  updatedAt:          timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
});

export const carts = mysqlTable("carts", {
  id:                 int("id").autoincrement().primaryKey(),
  userId:             varchar("userId", { length: 255 })
                        .notNull()
                        .references(() => users.id, { onDelete: "cascade" }),
  itemId:             int("itemId")
                        .notNull()
                        .references(() => items.id, { onDelete: "cascade" }),
  quantity:           int("quantity").notNull().default(0),

  createdAt:          timestamp("created_at").defaultNow().notNull(),
  updatedAt:          timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
});

export const DeliveryStatus = mysqlEnum("deliveryStatus", [
  "CANCELED",
  "PREPARING",
  "FOR_DELIVERY",
  "NO_SHOW",
  "COMPLETED"
]);

export const DeliveryStatusDB = {
  CANCELED:       "CANCELED",
  PREPARING:      "PREPARING",
  FOR_DELIVERY:   "FOR_DELIVERY", 
  NO_SHOW:        "NO_SHOW",    // When the costumer did not show upon delivery.
  COMPLETED:      "COMPLETED"
} as const;

export const PaymentStatus = mysqlEnum("paymentStatus", [
  "PENDING",
  "CANCELLED",
  "COMPLETED"
]);

export const PaymentStatusDB = {
  PENDING:      "PENDING",
  CANCELLED:    "CANCELLED",
  COMPLETED:    "COMPLETED"
} as const;

export const PaymentMethod = mysqlEnum("paymentMethod", [
  "CASH",
  "CARD",
  "E_WALLET",
  "BANK_TRANSFER"
]);

export const PaymentMethodDB = {
  CASH:             "CASH",
  CARD:             "CARD",
  E_WALLET:         "E_WALLET",
  BANK_TRANSFER:    "BANK_TRANSFER"
} as const;

export const transactions = mysqlTable("transactions", {
  id:                 int("id").autoincrement().primaryKey(),
  userId:             varchar("userId", { length: 255 })
                        .notNull()
                        .references(() => users.id, { onDelete: "cascade" }),
  storeId:            int("storeId")
                        .notNull()
                        .references(() => stores.id, { onDelete: "cascade" }),
  totalAmount:        int("totalAmount").notNull().default(0),
  status:             PaymentStatus.notNull().default("PENDING"),
  paymentMethod:      PaymentMethod.notNull().default("CASH"),
  deliveryStatus:     DeliveryStatus.notNull().default("PREPARING"),
  
  createdAt:          timestamp("created_at").defaultNow().notNull(),
  updatedAt:          timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
});

export const transactionItems = mysqlTable("transaction_items", {
  id:                 int("id").autoincrement().primaryKey(),
  transactionId:      int("transactionId")
                        .notNull()
                        .references(() => transactions.id, { onDelete: "cascade" }),
  itemId:             int("itemId")
                        .notNull()
                        .references(() => items.id, { onDelete: "cascade" }),
  quantity:           int("quantity").notNull().default(1),
  priceAtPurchase:    int("priceAtPurchase").notNull().default(0), // store price snapshot

  createdAt:          timestamp("created_at").defaultNow().notNull(),
  updatedAt:          timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
});
