import { Prisma } from "@kept/db";

const UNIQUE_VIOLATION = "P2002";
const RECORD_NOT_FOUND = "P2025";

export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === UNIQUE_VIOLATION;
}

/** Postgres refused a row an exclusion constraint holds against another (SQLSTATE 23P01). */
export function isExclusionViolation(error: unknown, constraint: string): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
  const details = `${error.message} ${JSON.stringify(error.meta ?? {})}`;
  return details.includes("23P01") || details.includes(constraint);
}

/** An update or delete whose `where` matched no row. */
export function isRecordNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === RECORD_NOT_FOUND;
}
