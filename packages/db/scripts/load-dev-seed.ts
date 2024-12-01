/**
 * Replaces everything in the dev database with the rows in seed/dev-seed.json. Everyone is
 * signed out, since login tokens aren't part of the seed.
 */
import { readFile } from "node:fs/promises";
import pg from "pg";
import { connectDevDatabase, DEV_SEED_FILE, DEV_SEED_TABLES, type DevSeed } from "./dev-seed.ts";

async function main() {
  const seed: DevSeed = JSON.parse(await readFile(DEV_SEED_FILE, "utf8"));
  const client = await connectDevDatabase("db:seed");
  try {
    await client.query("BEGIN");
    const tables = DEV_SEED_TABLES.map((table) => pg.escapeIdentifier(table)).join(", ");
    await client.query(`TRUNCATE ${tables} CASCADE`);

    for (const table of DEV_SEED_TABLES) {
      const name = pg.escapeIdentifier(table);
      await client.query(
        `INSERT INTO ${name} SELECT * FROM jsonb_populate_recordset(NULL::${name}, $1::jsonb)`,
        [JSON.stringify(seed[table])],
      );
    }
    await client.query("COMMIT");

    const counts = Object.fromEntries(DEV_SEED_TABLES.map((table) => [table, seed[table].length]));
    console.info(JSON.stringify(counts, null, 2));
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

await main();
