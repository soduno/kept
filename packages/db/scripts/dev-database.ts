import pg from "pg";

/** A client on the dev database; refuses production and the test database. */
export async function connectDevDatabase(script: string): Promise<pg.Client> {
  if (process.env.NODE_ENV === "production") throw new Error(`${script} runs in development only`);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (new URL(url).pathname.endsWith("_test")) {
    throw new Error(`${script} never touches a test database`);
  }

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  return client;
}
