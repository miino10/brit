import { drizzle, PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { schema } from "./schema";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
console.log( process.env.PGDATABASE, process.env.PGUSER, process.env.PGPASSWORD);
const client = postgres({
  host: "localhost",
  port: parseInt("5432"),
  database: process.env.PGDATABASE,
  username: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  max: 20,
  idle_timeout: 30,
  max_lifetime: 60 * 30,
  prepare: false,
  connect_timeout: 10,
});

// 👇 Fully typed
export const db: PostgresJsDatabase<typeof schema> = drizzle(client, { schema });

export { client };

export const closeDb = async () => {
  await client.end();
};
