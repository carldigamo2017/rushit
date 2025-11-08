import { config } from "dotenv";
import { migrate } from 'drizzle-orm/mysql2/migrator';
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

const main = async () => {
  try {
    await migrate(db, { migrationsFolder: "drizzle" });
  }
  catch (error) {
    console.error("Error during migration: ", error);
    process.exit(1);
  }
  finally {
    await connection.end();
  }
};

main();
