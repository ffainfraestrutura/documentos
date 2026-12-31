import { Pool } from "pg";

let pool: Pool | null = null;

export function getAlterdataPool(): Pool {
  if (!pool) {
    pool = new Pool({
      host: process.env.DB_ALTERDATA_HOST ?? "127.0.0.1",
      port: Number(process.env.DB_ALTERDATA_PORT ?? 5432),
      user: process.env.DB_ALTERDATA_USERNAME ?? "postgres",
      password: process.env.DB_ALTERDATA_PASSWORD ?? "",
      database: process.env.DB_ALTERDATA_DATABASE ?? "alterdata",
    });
  }
  return pool;
}

export async function queryAlterdata<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await getAlterdataPool().query(sql, params);
  return result.rows as T[];
}

export async function queryAlterdataOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await queryAlterdata<T>(sql, params);
  return rows[0] ?? null;
}
