/** DADOS DE EXEMPLO — pessoa fictícia. Nenhum valor é real. */
import type { BudgetLine, Debt, ExpenseCategory, Goal, Movement } from "./finance";

const kz = (value: number) => value * 100; // apenas para valores inteiros de exemplo

export const DEMO_MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
export const DEMO_CURRENT_MONTH = "2026-12";

// Valores por mês, na ordem de DEMO_MONTHS.
const EXPENSES: [ExpenseCategory, string, string, number[]][] = [
  ["Habitação", "Renda da casa (exemplo)", "03", [120000, 120000, 120000, 120000, 120000, 120000]],
  ["Alimentação", "Compras do mês (exemplo)", "06", [95000, 102000, 98000, 105000, 99000, 118000]],
  ["Transporte", "Táxi e combustível (exemplo)", "09", [38000, 42000, 40000, 45000, 41000, 36000]],
  ["Saúde", "Farmácia (exemplo)", "11", [12000, 8000, 25000, 9000, 14000, 11000]],
  ["Educação", "Propina (exemplo)", "12", [45000, 45000, 45000, 45000, 45000, 45000]],
  ["Lazer", "Passeio em família (exemplo)", "19", [22000, 30000, 18000, 27000, 24000, 48000]],
  ["Dívidas", "Prestação (exemplo)", "21", [40000, 40000, 40000, 40000, 40000, 40000]],
  ["Outros", "Diversos (exemplo)", "23", [15000, 11000, 19000, 13000, 17000, 21000]],
];
const EXTRAS = [40000, 65000, 30000, 80000, 55000, 120000];
const SAVINGS = [50000, 60000, 40000, 70000, 60000, 90000];

export const demoMovements: Movement[] = DEMO_MONTHS.flatMap((month, i) => [
  { id: `s-${month}`, kind: "receita", category: "Salário", description: "Salário (exemplo)", date: `${month}-01`, amount: kz(450000) },
  { id: `x-${month}`, kind: "receita", category: "Rendimentos extras", description: "Trabalho extra (exemplo)", date: `${month}-15`, amount: kz(EXTRAS[i]) },
  { id: `p-${month}`, kind: "poupanca", category: "Poupança", description: "Depósito de poupança (exemplo)", date: `${month}-02`, amount: kz(SAVINGS[i]) },
  ...EXPENSES.map(([category, description, day, values]): Movement => ({
    id: `${category}-${month}`, kind: "despesa", category, description, date: `${month}-${day}`, amount: kz(values[i]),
  })),
]);

export const demoBudget: BudgetLine[] = [
  { category: "Habitação", planned: kz(120000) },
  { category: "Alimentação", planned: kz(110000) },
  { category: "Transporte", planned: kz(45000) },
  { category: "Saúde", planned: kz(20000) },
  { category: "Educação", planned: kz(45000) },
  { category: "Lazer", planned: kz(35000) },
  { category: "Dívidas", planned: kz(40000) },
  { category: "Outros", planned: kz(20000) },
];

export const demoDebts: Debt[] = [
  { creditor: "Credor de exemplo A", initial: kz(360000), paid: kz(240000), dueDate: "2027-03-31" },
  { creditor: "Credor de exemplo B", initial: kz(150000), paid: kz(60000), dueDate: "2027-01-15" },
];

// Os valores acumulados somam o total poupado (370 000 Kz).
export const demoGoals: Goal[] = [
  { name: "Fundo de emergência", target: kz(600000), saved: kz(250000), deadline: "2027-08-31" },
  { name: "Computador para estudos", target: kz(400000), saved: kz(120000), deadline: "2027-05-31" },
];
