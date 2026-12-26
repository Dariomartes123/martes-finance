import { readFileSync, readdirSync } from "node:fs";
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
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb, email text, created_at timestamptz default now(), email_confirmed_at timestamptz);
    create function auth.jwt() returns jsonb language sql stable
      as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    grant execute on function auth.jwt() to anon, authenticated;
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  for (const file of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await db.exec(`insert into auth.users (id, raw_user_meta_data) values ('${ANA}', '{"full_name":"Ana"}'), ('${BENTO}', '{"full_name":"Bento"}')`);
  anaGoal = (await as(ANA, "insert into goals (name, target_cents, deadline) values ('Meta', 100, '2027-01-01') returning id")).rows[0].id as string;
  anaDebt = (await as(ANA, "insert into debts (creditor, initial_cents, due_date) values ('X', 100, '2027-01-01') returning id")).rows[0].id as string;
  await as(ANA, "insert into movements (kind, category, amount_cents, occurred_on) values ('receita','Salário',500,'2026-12-01')");
  await as(ANA, "insert into budgets (month, category, planned_cents) values ('2026-12-01','Lazer',100)");
  await as(ANA, `select pay_debt('${anaDebt}', 10, '2026-12-01')`);
});

describe("isolamento entre utilizadores (RLS)", () => {
  it.each(TABLES)("%s: a Ana vê a sua linha, o Bento não vê a dela", async (table) => {
    expect((await as(ANA, `select * from ${table}`)).rows.length).toBeGreaterThan(0);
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
    await expect(as(BENTO, `insert into debt_payments (debt_id, amount_cents, paid_on) values ('${anaDebt}', 1, '2026-12-01')`)).rejects.toThrow(/permission denied/);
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

describe("pagamentos de dívida (Etapa 3)", () => {
  const count = async (sql: string) => (await as(ANA, sql)).rows.length;
  let debt: string;
  beforeAll(async () => {
    debt = (await as(ANA, "insert into debts (creditor, initial_cents, due_date) values ('Loja', 1000, '2027-01-01') returning id")).rows[0].id as string;
  });
  it("cria o pagamento e a despesa juntos", async () => {
    await as(ANA, `select pay_debt('${debt}', 400, '2026-12-10')`);
    expect(await count("select 1 from movements where description = 'Pagamento a Loja' and amount_cents = 400")).toBe(1);
  });
  it("recusa pagar mais do que o saldo, sem deixar despesa", async () => {
    await expect(as(ANA, `select pay_debt('${debt}', 601, '2026-12-11')`)).rejects.toThrow(/pagamento_excede_divida/);
    expect(await count("select 1 from movements where description = 'Pagamento a Loja'")).toBe(1);
    await expect(as(ANA, `update debts set initial_cents = 399 where id = '${debt}'`)).rejects.toThrow(/valor_inferior_ao_pago/);
  });
  it("outro utilizador não paga nem vê totais alheios", async () => {
    await expect(as(BENTO, `select pay_debt('${debt}', 1, '2026-12-11')`)).rejects.toThrow(/divida_inexistente/);
    expect((await as(BENTO, "select * from monthly_totals()")).rows).toHaveLength(0);
    await expect(as(null, "select * from monthly_totals()")).rejects.toThrow(/permission denied/);
  });
  it("apagar a dívida remove pagamentos e despesas ligadas", async () => {
    await as(ANA, `delete from debts where id = '${debt}'`);
    expect(await count("select 1 from movements where description = 'Pagamento a Loja'")).toBe(0);
  });
});

describe("metas (Etapa 4)", () => {
  it("soma os depósitos só do próprio utilizador", async () => {
    const goal = (await as(ANA, "insert into goals (name, target_cents, deadline) values ('Casa', 1000, '2027-01-01') returning id")).rows[0].id;
    await as(ANA, `insert into movements (kind, category, amount_cents, occurred_on, goal_id) values ('poupanca','Poupança',250,'2026-12-01','${goal}'), ('poupanca','Poupança',50,'2026-12-02','${goal}')`);
    expect((await as(ANA, "select total from goal_totals()")).rows).toEqual([{ total: 300 }]);
    expect((await as(BENTO, "select * from goal_totals()")).rows).toHaveLength(0);
    await expect(as(null, "select * from goal_totals()")).rejects.toThrow(/permission denied/);
  });
});

describe("integridade dos pagamentos (auditoria)", () => {
  it("a API não separa o pagamento da despesa", async () => {
    const debt = (await as(ANA, "insert into debts (creditor, initial_cents, due_date) values ('Z', 1000, '2027-01-01') returning id")).rows[0].id;
    await as(ANA, `select pay_debt('${debt}', 100, '2026-12-10')`);
    expect((await as(ANA, "update movements set amount_cents = 1 where debt_payment_id is not null returning id")).rows).toHaveLength(0);
    expect((await as(ANA, "delete from movements where debt_payment_id is not null returning id")).rows).toHaveLength(0);
    await expect(as(ANA, `insert into debt_payments (debt_id, amount_cents, paid_on) values ('${debt}', 1, '2026-12-10')`)).rejects.toThrow(/permission denied/);
    await as(ANA, "delete from debt_payments");
    expect((await as(ANA, "select 1 from movements where debt_payment_id is not null")).rows).toHaveLength(0);
  });
});

describe("eliminação da conta", () => {
  const CARLA = "33333333-3333-3333-3333-333333333333";
  const claims = (age: number) => JSON.stringify({ amr: [{ method: "password", timestamp: Math.floor(Date.now() / 1000) - age }] });
  const count = async (table: string, id: string) =>
    (await db.query(`select 1 from ${table} where ${table === "profiles" ? "id" : "user_id"} = '${id}'`)).rows.length;

  beforeAll(async () => {
    await db.exec(`insert into auth.users (id, raw_user_meta_data) values ('${CARLA}', '{"full_name":"Carla"}')`);
    const goal = (await as(CARLA, "insert into goals (name, target_cents, deadline) values ('M', 100, '2027-01-01') returning id")).rows[0].id;
    const debt = (await as(CARLA, "insert into debts (creditor, initial_cents, due_date) values ('Y', 100, '2027-01-01') returning id")).rows[0].id;
    await as(CARLA, `insert into movements (kind, category, amount_cents, occurred_on, goal_id) values ('poupanca','Poupança',5,'2026-12-01','${goal}')`);
    await as(CARLA, "insert into budgets (month, category, planned_cents) values ('2026-12-01','Lazer',100)");
    await as(CARLA, `select pay_debt('${debt}', 10, '2026-12-01')`);
  });

  it("recusa sem palavra-passe introduzida há pouco", async () => {
    await expect(as(CARLA, "select delete_my_account()")).rejects.toThrow(/confirmacao_necessaria/);
    await db.exec(`set request.jwt.claims = '${claims(3600)}'`);
    await expect(as(CARLA, "select delete_my_account()")).rejects.toThrow(/confirmacao_necessaria/);
    expect(await count("profiles", CARLA)).toBe(1);
  });
  it("visitantes sem sessão não a podem chamar", async () => {
    await expect(as(null, "select delete_my_account()")).rejects.toThrow(/permission denied/);
  });
  it("apaga a própria conta e todos os registos, sem tocar nos dos outros", async () => {
    const before = await Promise.all(TABLES.map((t) => count(t, ANA)));
    await db.exec(`set request.jwt.claims = '${claims(10)}'`);
    await as(CARLA, "select delete_my_account()");
    await db.exec("reset request.jwt.claims");
    for (const table of TABLES) expect(await count(table, CARLA), table).toBe(0);
    expect((await db.query(`select 1 from auth.users where id = '${CARLA}'`)).rows).toHaveLength(0);
    expect(await Promise.all(TABLES.map((t) => count(t, ANA)))).toEqual(before);
  });
});

describe("administração e planos", () => {
  const ADMIN = "44444444-4444-4444-4444-444444444444";
  beforeAll(async () => {
    await db.exec(`insert into auth.users (id, raw_user_meta_data, email) values ('${ADMIN}', '{"full_name":"Admin"}', 'admin@exemplo.com')`);
    await db.exec(`insert into public.admins values ('${ADMIN}')`);
  });

  it("um utilizador normal não lista contas, não muda planos nem se torna administrador", async () => {
    await expect(as(ANA, "select * from admin_list_users()")).rejects.toThrow(/sem_permissao/);
    await expect(as(ANA, `select admin_set_plan('${ANA}', 'pago', '2030-01-01')`)).rejects.toThrow(/sem_permissao/);
    await expect(as(ANA, `insert into admins values ('${ANA}')`)).rejects.toThrow(/permission denied/);
    await expect(as(ANA, `insert into subscriptions (user_id, plan, paid_until) values ('${ANA}', 'pago', '2030-01-01')`)).rejects.toThrow(/permission denied/);
    await expect(as(null, "select * from admin_list_users()")).rejects.toThrow(/permission denied/);
  });
  it("o administrador muda o plano; cada um só vê o seu", async () => {
    await as(ADMIN, `select admin_set_plan('${ANA}', 'pago', '2030-01-01')`);
    expect((await as(ANA, "select plan from subscriptions")).rows).toEqual([{ plan: "pago" }]);
    expect((await as(BENTO, "select * from subscriptions")).rows).toHaveLength(0);
    await expect(as(ANA, "update subscriptions set paid_until = '2099-01-01'")).rejects.toThrow(/permission denied/);
    await expect(as(ADMIN, `select admin_set_plan('${ANA}', 'pago', null)`)).rejects.toThrow(/check constraint/);
  });
  it("ser administrador não dá acesso aos registos financeiros dos outros", async () => {
    for (const table of ["movements", "budgets", "debts", "debt_payments", "goals"])
      expect((await as(ADMIN, `select * from ${table}`)).rows, table).toHaveLength(0);
  });
});
