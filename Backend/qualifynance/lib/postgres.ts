import pg from "pg";
import { AsyncLocalStorage } from "node:async_hooks";
import { readFileSync } from "node:fs";

const {Pool,types}=pg;
types.setTypeParser(20,Number);

export const pool=new Pool({
  host:process.env.QF_DB_HOST || "db",
  port:5432,
  database:"qualibra",
  user:"qualifynance",
  password:process.env.QF_DB_PASSWORD,
  max:10,
  connectionTimeoutMillis:5000
});

const scoped=new AsyncLocalStorage<any>();

export async function initFinance() {
  await pool.query(
    readFileSync(
      new URL("../schema.sql",import.meta.url),
      "utf8"
    )
  );
}

export async function withFinanceLock<T>(
  run:()=>Promise<T>
) {
  const client=await pool.connect();
  let locked=false;

  try {
    await client.query(
      "SELECT pg_advisory_lock(761284539)"
    );

    locked=true;
    return await scoped.run(client,run);

  } finally {
    let destroy=false;

    try {
      if(locked) {
        await client.query(
          "SELECT pg_advisory_unlock(761284539)"
        );
      }
    } catch {
      destroy=true;
    }

    client.release(destroy);
  }
}

export function translateSql(source:string) {
  let sql=source.trim();

  const ignore=/^INSERT OR IGNORE INTO\b/i.test(sql);

  if(ignore) {
    sql=sql.replace(
      /^INSERT OR IGNORE INTO/i,"INSERT INTO"
    );
  }

  let i=0;

  sql=sql.replace(
    /\?(\d+)?/g,
    (_,n)=>"$"+(n || ++i)
  );

  sql=sql.replace(
    /json_each\(([^,]+),\s*'\$\.entries'\)/g,
    (_,expr)=>
      `jsonb_array_elements(COALESCE((${expr})::jsonb -> 'entries','[]'::jsonb))`
  );

  sql=sql.replace(
    /json_extract\(payload,\s*'\$\.summary'\)/g,
    "((payload::jsonb -> 'summary')::text)"
  );

  sql=sql.replace(
    /json_extract\(([^,]+),\s*'\$\.(\w+)'\)/g,
    (_,expr,key)=>
      `((${expr})::jsonb ->> '${key}')`
  );

  sql=sql.replace(
    /\bIS NOT\s+(?=\(\()/g,
    "IS DISTINCT FROM "
  );

  sql=sql.replace(
    /\$(\d+) IS NOT NULL/g,
    (_,n)=>`$${n}::text IS NOT NULL`
  );

  if(ignore) {
    sql=sql.replace(/;$/,"")+" ON CONFLICT DO NOTHING";
  }

  return sql;
}

export const binding={
  prepare(source:string) {
    const sql=translateSql(source);

    const make=(values:unknown[])=>{
      const query=()=>
        (scoped.getStore() || pool).query(sql,values);

      return {
        bind:(...params:unknown[])=>make(params),

        first:async <T=any>()=>
          (await query()).rows[0] as T || null,

        all:async <T=any>()=>({
          results:(await query()).rows as T[]
        }),

        run:async()=>({
          meta:{
            changes:(await query()).rowCount || 0
          }
        })
      };
    };

    return make([]);
  }
};