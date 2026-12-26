import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const ANA = "11111111-1111-1111-1111-111111111111";
const BENTO = "22222222-2222-2222-2222-222222222222";
const TABLES = ["profiles", "goals", "movements", "budgets", "debts", "debt_payments"];
const db = new PGlite();

/** Executa como um utilizador autenticado, tal como a API do Supabase faz. */
async function as(user: string | null, sql: string) {
  await db.exec(`set role ${user ? "authenticated" : "anon"}; set request.jwt.claim.sub = '${user ?? ""}';`);
  try {
    return await db.query<Record<string, unknown>>(sql);
  } finally {
    await db.exec("reset role");
  }
}

let anaGoal: string;
let anaDebt: string;

beforeAll(async () => {
  // Imitação mínima do que o Supabase já fornece.
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  await db.exec(readFileSync("supabase/migrations/20261226000000_inicial.sql", "utf8"));
  await db.exec(`insert into auth.users values ('${ANA}', '{"full_name":"Ana"}'), ('${BENTO}', '{"full_name":"Bento"}')`);
  anaGoal = (await as(ANA, "insert into goals (name, target_cents, deadline) values ('Meta', 100, '2027-01-01') returning id")).rows[0].id as string;
  anaDebt = (await as(ANA, "insert into debts (creditor, initial_cents, due_date) values ('X', 100, '2027-01-01') returning id")).rows[0].id as string;
  await as(ANA, "insert into movements (kind, category, amount_cents, occurred_on) values ('receita','Salário',500,'2026-12-01')");
  await as(ANA, "insert into budgets (month, category, planned_cents) values ('2026-12-01','Lazer',100)");
  await as(ANA, `insert into debt_payments (debt_id, amount_cents, paid_on) values ('${anaDebt}', 10, '2026-12-01')`);
});

describe("isolamento entre utilizadores (RLS)", () => {
  it.each(TABLES)("%s: a Ana vê a sua linha, o Bento não vê a dela", async (table) => {
    expect((await as(ANA, `select * from ${table}`)).rows).toHaveLength(1);
    const owner = table === "profiles" ? "id" : "user_id";
    expect((await as(BENTO, `select * from ${table} where ${owner} = '${ANA}'`)).rows).toHaveLength(0);
  });
  it.each(TABLES)("%s: visitantes sem sessão não têm acesso", async (table) => {
    await expect(as(null, `select * from ${table}`)).rejects.toThrow(/permission denied/);
  });
  it("o Bento não altera nem apaga dados da Ana", async () => {
    expect((await as(BENTO, "update movements set amount_cents = 1 returning id")).rows).toHaveLength(0);
    expect((await as(BENTO, "delete from debts returning id")).rows).toHaveLength(0);
    expect((await as(BENTO, `update profiles set full_name = 'x' where id = '${ANA}' returning id`)).rows).toHaveLength(0);
  });
  it("o Bento não cria dados em nome da Ana", async () => {
    await expect(as(BENTO, `insert into movements (user_id, kind, category, amount_cents, occurred_on) values ('${ANA}','receita','Salário',1,'2026-12-01')`)).rejects.toThrow(/row-level security/);
  });
  it("o Bento não liga registos à meta ou dívida da Ana", async () => {
    await expect(as(BENTO, `insert into debt_payments (debt_id, amount_cents, paid_on) values ('${anaDebt}', 1, '2026-12-01')`)).rejects.toThrow(/foreign key/);
    await expect(as(BENTO, `insert into movements (kind, category, amount_cents, occurred_on, goal_id) values ('poupanca','Poupança',1,'2026-12-01','${anaGoal}')`)).rejects.toThrow(/foreign key/);
  });
  it("recusa valores e categorias inválidos", async () => {
    await expect(as(ANA, "insert into movements (kind, category, amount_cents, occurred_on) values ('despesa','Lazer',-5,'2026-12-01')")).rejects.toThrow(/check/);
    await expect(as(ANA, "insert into movements (kind, category, amount_cents, occurred_on) values ('despesa','Salário',5,'2026-12-01')")).rejects.toThrow(/check/);
  });
  it("apagar a meta mantém o depósito", async () => {
    await as(ANA, `insert into movements (kind, category, amount_cents, occurred_on, goal_id) values ('poupanca','Poupança',7,'2026-12-01','${anaGoal}')`);
    await as(ANA, `delete from goals where id = '${anaGoal}'`);
    expect((await as(ANA, "select goal_id from movements where kind = 'poupanca'")).rows).toEqual([{ goal_id: null }]);
  });
});
