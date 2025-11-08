import { sql } from "drizzle-orm";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

import * as schema from "@/db/schema/users";

config({ path: ".env.local" });

const connection = mysql.createPool({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  database: process.env.DATABASE_NAME,
  password: process.env.DATABASE_PASSWORD,
  port: process.env.DATABASE_PORT as number | undefined,
  multipleStatements: true,
});

// Initialize drizzle client
const db = drizzle(connection, { schema: schema, mode: "default", logger: true });

const dropAllTables = async () => {
  // Disable foreign key checks
  await db.execute(sql`SET FOREIGN_KEY_CHECKS = 0`);

  const tables = await db.select({ tableName: sql`table_name` })
    .from(sql`information_schema.tables`)
    .where(sql`table_schema = DATABASE()`);

  for (const { tableName } of tables) {
    await db.execute(sql`DROP TABLE IF EXISTS ${sql.identifier(String(tableName))}`);
  }

  // Re-enable foreign key checks
  await db.execute(sql`SET FOREIGN_KEY_CHECKS = 1`);
};

const reset = async () => {
  console.log('⏳ Resetting database...');
  try {
    await dropAllTables();
    console.log('✅ Reset successful');
  } catch (error) {
    console.error('❌ Reset failed', error);
  }
};

reset();