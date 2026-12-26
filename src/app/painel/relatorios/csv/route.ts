import { type NextRequest } from "next/server";
import { today } from "@/lib/dates";
import { yearMovements } from "@/lib/finance-data";
import { toCsv } from "@/lib/reports";

export async function GET(request: NextRequest) {
  const asked = request.nextUrl.searchParams.get("ano") ?? "";
  const year = /^20\d{2}$/.test(asked) ? asked : today().slice(0, 4);
  // yearMovements exige sessão; a RLS limita os dados ao próprio utilizador.
  const movements = await yearMovements(year);
  return new Response(toCsv(movements.reverse()), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="martes-finance-${year}.csv"`,
      "cache-control": "private, no-store",
    },
  });
}
