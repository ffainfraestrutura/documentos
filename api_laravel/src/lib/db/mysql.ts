import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

export function getMainPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST ?? "127.0.0.1",
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USERNAME ?? "root",
      password: process.env.DB_PASSWORD ?? "",
      database: process.env.DB_DATABASE ?? "laravel",
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return pool;
}

let pool2: mysql.Pool | null = null;

export function getMysql2Pool(): mysql.Pool {
  if (!pool2) {
    pool2 = mysql.createPool({
      host: process.env.DB_SECOND_HOST ?? "127.0.0.1",
      port: Number(process.env.DB_SECOND_PORT ?? 3306),
      user: process.env.DB_SECOND_USERNAME ?? "root",
      password: process.env.DB_SECOND_PASSWORD ?? "",
      database: process.env.DB_SECOND_DATABASE ?? "bdcorp",
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return pool2;
}

export async function queryMain<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const [rows] = await getMainPool().query(sql, params);
  return rows as T[];
}

export async function queryMainOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await queryMain<T>(sql, params);
  return rows[0] ?? null;
}

export async function executeMain(
  sql: string,
  params: unknown[] = []
): Promise<mysql.ResultSetHeader> {
  const [result] = await getMainPool().execute(sql, params);
  return result as mysql.ResultSetHeader;
}

export async function queryMysql2<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const [rows] = await getMysql2Pool().query(sql, params);
  return rows as T[];
}

export async function executeMysql2(
  sql: string,
  params: unknown[] = []
): Promise<mysql.ResultSetHeader> {
  const [result] = await getMysql2Pool().execute(sql, params);
  return result as mysql.ResultSetHeader;
}

export async function queryMysql2One<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await queryMysql2<T>(sql, params);
  return rows[0] ?? null;
}
