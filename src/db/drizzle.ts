import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

import * as schema from "./schema/users";

const globalForDrizzle = globalThis as {
  connection?: typeof connection;
  db?: ReturnType<typeof drizzle<typeof schema, mysql.Pool>>;
};

// Create a new connection
const connection = mysql.createPool({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  database: process.env.DATABASE_NAME,
  password: process.env.DATABASE_PASSWORD,
  port: process.env.DATABASE_PORT as number | undefined,
  multipleStatements: true,
});

// Initialize drizzle client
const db = 
  globalForDrizzle.db ??
  drizzle(connection,
  { 
    schema: schema,
    mode: "default",
    logger: false
  }
);

// Store the instance globally in development
if (process.env.NODE_ENV !== "production") {
  globalForDrizzle.connection = connection;
  globalForDrizzle.db = db;
}

export { connection, db };