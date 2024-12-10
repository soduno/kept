/**
 * Replaces everything in the dev database with the rows in seed/dev-seed.json, with every date
 * moved by whole weeks so the bookings sit around today. Everyone is signed out, since login
 * tokens aren't part of the seed.
 */
import pg from "pg";
import { DEV_SEED_TABLES, readDevSeed, seedShiftDays } from "../dist/index.js";
import { connectDevDatabase } from "./dev-database.ts";

interface TimeColumn {
  table: string;
  column: string;
  type: "timestamptz" | "date" | "tstzrange";
}

/** The SQL that moves one column by `$1` days. */
function shifted({ column, type }: TimeColumn): string {
  const name = pg.escapeIdentifier(column);
  if (type === "date") return `${name} = ${name} + $1::int`;
  if (type === "timestamptz") return `${name} = ${name} + make_interval(days => $1)`;
  return `${name} = tstzrange(lower(${name}) + make_interval(days => $1), upper(${name}) + make_interval(days => $1), '[)')`;
}

async function shiftDates(client: pg.Client, days: number) {
  const { rows } = await client.query<TimeColumn>(
    `SELECT table_name AS table, column_name AS column, udt_name AS type
     FROM information_schema.columns
     WHERE table_schema = current_schema()
       AND table_name = ANY($1)
       AND udt_name IN ('timestamptz', 'date', 'tstzrange')`,
    [DEV_SEED_TABLES],
  );
  for (const table of DEV_SEED_TABLES) {
    const columns = rows.filter((row) => row.table === table);
    if (columns.length === 0) continue;
    await client.query(
      `UPDATE ${pg.escapeIdentifier(table)} SET ${columns.map(shifted).join(", ")}`,
      [days],
    );
  }
}

async function main() {
  const seed = await readDevSeed();
  const days = seedShiftDays(seed.savedOn);
  const client = await connectDevDatabase("db:seed");
  try {
    await client.query("BEGIN");
    // Days are added in Copenhagen time, so a booking at 08:00 stays at 08:00 across summer time.
    await client.query("SET LOCAL TIME ZONE 'Europe/Copenhagen'");
    const tables = DEV_SEED_TABLES.map((table) => pg.escapeIdentifier(table)).join(", ");
    await client.query(`TRUNCATE ${tables} CASCADE`);

    for (const table of DEV_SEED_TABLES) {
      const name = pg.escapeIdentifier(table);
      await client.query(
        `INSERT INTO ${name} SELECT * FROM jsonb_populate_recordset(NULL::${name}, $1::jsonb)`,
        [JSON.stringify(seed[table])],
      );
    }
    if (days !== 0) await shiftDates(client, days);
    await client.query("COMMIT");

    const counts = Object.fromEntries(DEV_SEED_TABLES.map((table) => [table, seed[table].length]));
    console.info(JSON.stringify({ shiftedDays: days, ...counts }, null, 2));
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

await main();
