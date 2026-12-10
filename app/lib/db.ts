import { Pool, type PoolClient } from "pg";
import fs from "fs";
import path from "path";

// Keeps existing `import type { RowDataPacket } from "@/app/lib/db"` code compiling
export type RowDataPacket = Record<string, any>;

function translate(sql: string, params: any[] = []) {
  const values: any[] = [];
  let i = 0;
  const text = sql.replace(/VALUES\s+\?|\?/gi, (m) => {
    const p = params[i++];
    if (m.startsWith("VALUES") || m.startsWith("values")) {
      // bulk insert: p is an array of row arrays
      const rows = (p as any[][]).map(
        (row) => "(" + row.map((v) => `$${values.push(v)}`).join(", ") + ")"
      );
      return "VALUES " + rows.join(", ");
    }
    return `$${values.push(p)}`;
  });
  return { text, values };
}

async function run(client: Pool | PoolClient, sql: string, params?: any[]): Promise<[any, any]> {
  const { text, values } = translate(sql, params);
  const res = await client.query(text, values);
  const isRows = res.command === "SELECT" || res.rows.length > 0;
  return [isRows ? res.rows : { affectedRows: res.rowCount }, res];
}

function ssl() {
  switch (process.env.DB_SSL) {
    case "true":
      return { ca: fs.readFileSync(path.join(process.cwd(), process.env.DB_CA_PATH ?? "ca.pem")) };
    case "no-verify":
      return { rejectUnauthorized: false };
    default:
      return undefined;
  }
}

export function makeDb() {
  const raw = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: ssl(),
    max: 5,
  });
  return {
    query: <T = RowDataPacket[]>(sql: string, params?: any[]) =>
      run(raw, sql, params) as Promise<[T, any]>,
    async getConnection() {
      const c = await raw.connect();
      return {
        query: <T = RowDataPacket[]>(sql: string, params?: any[]) =>
          run(c, sql, params) as Promise<[T, any]>,
        beginTransaction: () => c.query("BEGIN"),
        commit: () => c.query("COMMIT"),
        rollback: () => c.query("ROLLBACK"),
        release: () => c.release(),
      };
    },
    end: () => raw.end(),
  };
}

const globalForDb = globalThis as unknown as { pool?: ReturnType<typeof makeDb> };
export const pool = globalForDb.pool ?? makeDb();
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;