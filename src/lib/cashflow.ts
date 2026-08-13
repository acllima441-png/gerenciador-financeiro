import "server-only";
import { prisma } from "@/lib/prisma";

export type DailyCashFlow = {
  date: string; // yyyy-mm-dd (UTC)
  entradas: number;
  saidas: number;
  saldoDia: number;
  saldoAcumulado: number;
};

function toKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Builds a day-by-day cash flow for `institutionId` between `start` and `end`
 * (inclusive, UTC dates), anchored so the accumulated balance on the last day
 * matches the institution's current total bank balance.
 */
export async function getCashFlow(
  institutionId: string,
  start: Date,
  end: Date,
): Promise<DailyCashFlow[]> {
  const [revenues, expenses, accounts] = await Promise.all([
    prisma.revenue.findMany({
      where: { institutionId, valorRecebido: { gt: 0 } },
      select: { date: true, valorRecebido: true },
    }),
    prisma.expense.findMany({
      where: { institutionId, valorPago: { gt: 0 } },
      select: { date: true, dataPagamento: true, valorPago: true },
    }),
    prisma.bankAccount.findMany({ where: { institutionId }, select: { saldoAtual: true } }),
  ]);

  const currentTotalBalance = accounts.reduce((sum, a) => sum + a.saldoAtual, 0);

  // Net movement per day across all recorded history (not just the window),
  // so we can correctly derive the running balance at the start of the window.
  const netByDay = new Map<string, number>();
  for (const r of revenues) {
    const key = toKey(r.date);
    netByDay.set(key, (netByDay.get(key) ?? 0) + r.valorRecebido);
  }
  for (const e of expenses) {
    const key = toKey(e.dataPagamento ?? e.date);
    netByDay.set(key, (netByDay.get(key) ?? 0) - e.valorPago);
  }

  // Balance at the instant right before `start`: current total minus every
  // recorded movement from `start` onward (movements before `start` are
  // already baked into the account's current balance).
  const totalNetFromStartOnward = [...netByDay.entries()]
    .filter(([key]) => key >= toKey(start))
    .reduce((sum, [, v]) => sum + v, 0);
  let running = currentTotalBalance - totalNetFromStartOnward;

  const days: DailyCashFlow[] = [];
  const cursor = new Date(start);
  while (cursor.getTime() <= end.getTime()) {
    const key = toKey(cursor);
    const dayRevenues = revenues
      .filter((r) => toKey(r.date) === key)
      .reduce((s, r) => s + r.valorRecebido, 0);
    const dayExpenses = expenses
      .filter((e) => toKey(e.dataPagamento ?? e.date) === key)
      .reduce((s, e) => s + e.valorPago, 0);

    running += dayRevenues - dayExpenses;

    days.push({
      date: key,
      entradas: dayRevenues,
      saidas: dayExpenses,
      saldoDia: dayRevenues - dayExpenses,
      saldoAcumulado: running,
    });

    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return days;
}

export async function getSaldoProjetado(institutionId: string) {
  const [accounts, pendingRevenues, pendingExpenses] = await Promise.all([
    prisma.bankAccount.findMany({ where: { institutionId }, select: { saldoAtual: true } }),
    prisma.revenue.findMany({
      where: { institutionId, situacao: "PENDENTE" },
      select: { valor: true, valorRecebido: true },
    }),
    prisma.expense.findMany({
      where: { institutionId, situacao: { in: ["PENDENTE", "VENCIDA"] } },
      select: { valor: true, valorPago: true },
    }),
  ]);

  const saldoAtual = accounts.reduce((sum, a) => sum + a.saldoAtual, 0);
  const aReceber = pendingRevenues.reduce((sum, r) => sum + (r.valor - r.valorRecebido), 0);
  const aPagar = pendingExpenses.reduce((sum, e) => sum + (e.valor - e.valorPago), 0);

  return { saldoAtual, aReceber, aPagar, saldoProjetado: saldoAtual + aReceber - aPagar };
}
