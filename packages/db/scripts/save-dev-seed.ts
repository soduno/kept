/**
 * Writes every row of the dev database to seed/dev-seed.json, so `pnpm db:seed` can bring the
 * same data back later or on another machine.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import pg from "pg";
import { DEV_SEED_FILE, DEV_SEED_TABLES, seedToday } from "../dist/index.js";
import { connectDevDatabase } from "./dev-database.ts";

/** One row per line keeps the file readable and its diffs small. */
function serialize(savedOn: string, seed: Map<string, unknown[]>): string {
  const tables = [...seed].map(([table, rows]) => {
    const lines = rows.map((row) => `    ${JSON.stringify(row)}`);
    return rows.length === 0
      ? `  ${JSON.stringify(table)}: []`
      : `  ${JSON.stringify(table)}: [\n${lines.join(",\n")}\n  ]`;
  });
  return `{\n  "savedOn": ${JSON.stringify(savedOn)},\n${tables.join(",\n")}\n}\n`;
}

async function main() {
  const client = await connectDevDatabase("db:seed:save");
  try {
    const seed = new Map<string, unknown[]>();
    for (const table of DEV_SEED_TABLES) {
      // Sorted by the row's own JSON, so saving unchanged data gives an identical file.
      const { rows } = await client.query<{ rows: unknown[] }>(
        `SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY to_jsonb(t)::text), '[]') AS rows
         FROM ${pg.escapeIdentifier(table)} t`,
      );
      seed.set(table, rows[0]?.rows ?? []);
    }

    await mkdir(dirname(DEV_SEED_FILE), { recursive: true });
    await writeFile(DEV_SEED_FILE, serialize(seedToday(), seed));
    const counts = Object.fromEntries([...seed].map(([table, rows]) => [table, rows.length]));
    console.info(JSON.stringify(counts, null, 2));
  } finally {
    await client.end();
  }
}

await main();
