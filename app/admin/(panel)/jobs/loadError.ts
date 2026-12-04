import { isMissingTableError } from "@/lib/db";

export const loadError = (err: unknown) => {
  console.error("[admin careers]", err);
  return isMissingTableError(err)
    ? "The careers tables do not exist yet. Run database/migrate-careers.sql (or migrate-careers-postgres.sql) on your database."
    : "Database error. Please try again.";
};
