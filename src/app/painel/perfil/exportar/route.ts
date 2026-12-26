import { today } from "@/lib/dates";
import { requireUser } from "@/lib/auth/session";

// Cada tabela com colunas que a ordenam sem repetições, para paginar sem falhas.
const TABLES = [["profiles", "id"], ["movements", "id"], ["budgets", "month,category"], ["debts", "id"], ["debt_payments", "id"], ["goals", "id"], ["subscriptions", "user_id"]];

export async function GET() {
  // A RLS limita cada consulta aos registos do próprio utilizador.
  const { supabase, user } = await requireUser();
  const data: Record<string, unknown[]> = {};
  for (const [table, key] of TABLES) {
    const rows: unknown[] = [];
    for (let start = 0; ; start += 1000) {
      let query = supabase.from(table).select("*");
      for (const column of key.split(",")) query = query.order(column);
      const page = await query.range(start, start + 999);
      if (page.error) return new Response("Não foi possível exportar os dados. Tente novamente.", { status: 500 });
      rows.push(...page.data);
      if (page.data.length < 1000) break;
    }
    data[table] = rows;
  }
  const body = { exportadoEm: today(), email: user.email, nota: "Valores monetários em cêntimos de kwanza (100 = 1 Kz).", dados: data };
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="martes-finance-dados-${today()}.json"`,
      "cache-control": "private, no-store",
    },
  });
}
