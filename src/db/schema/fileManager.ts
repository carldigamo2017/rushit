import {
  int,
  varchar,
  timestamp,
  mysqlTable,
} from "drizzle-orm/mysql-core";

export const files = mysqlTable("files", {
  id:                 int("id").autoincrement().primaryKey(),
  fileName:           varchar("file_name", { length: 255 }).notNull(),
  fileUrl:            varchar("file_url", { length: 1000 }).notNull(),
  // image, document,
  fileType:           varchar("file_type", { length: 50 }).notNull(),
  // profilePic, itemPic, hrDocument.
  category:           varchar("category", { length: 50 }).notNull(),

  createdAt:          timestamp("created_at").defaultNow().notNull(),
  updatedAt:          timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
});