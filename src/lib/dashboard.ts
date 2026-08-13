import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export type DashboardFilters = {
  institutionIds: string[];
  monthStart: Date;
  monthEnd: Date;
  bankAccountId?: string;
  categoryId?: string;
  costCenterId?: string;
  situacao?: string;
  responsavelId?: string;
};

function revenueWhere(f: DashboardFilters): Prisma.RevenueWhereInput {
  return {
    institutionId: { in: f.institutionIds },
    date: { gte: f.monthStart, lte: f.monthEnd },
    ...(f.bankAccountId && { bankAccountId: f.bankAccountId }),
    ...(f.categoryId && { categoryId: f.categoryId }),
    ...(f.costCenterId && { costCenterId: f.costCenterId }),
    ...(f.situacao && { situacao: f.situacao as Prisma.EnumRevenueStatusFilter["equals"] }),
    ...(f.responsavelId && { createdById: f.responsavelId }),
  };
}

function expenseWhere(f: DashboardFilters): Prisma.ExpenseWhereInput {
  return {
    institutionId: { in: f.institutionIds },
    date: { gte: f.monthStart, lte: f.monthEnd },
    ...(f.bankAccountId && { bankAccountId: f.bankAccountId }),
    ...(f.categoryId && { categoryId: f.categoryId }),
    ...(f.costCenterId && { costCenterId: f.costCenterId }),
    ...(f.situacao && { situacao: f.situacao as Prisma.EnumExpenseStatusFilter["equals"] }),
    ...(f.responsavelId && { createdById: f.responsavelId }),
  };
}

export async function getDashboardCards(f: DashboardFilters) {
  const accountWhere: Prisma.BankAccountWhereInput = {
    institutionId: { in: f.institutionIds },
    ...(f.bankAccountId && { id: f.bankAccountId }),
  };

  const [
    accounts,
    revenuesInMonth,
    expensesInMonth,
    pendingRevenues,
    pendingExpenses,
  ] = await Promise.all([
    prisma.bankAccount.findMany({ where: accountWhere, select: { saldoAtual: true } }),
    prisma.revenue.findMany({ where: revenueWhere(f), select: { valor: true, situacao: true } }),
    prisma.expense.findMany({ where: expenseWhere(f), select: { valor: true, situacao: true } }),
    prisma.revenue.findMany({
      where: { institutionId: { in: f.institutionIds }, situacao: "PENDENTE" },
      select: { valor: true, valorRecebido: true },
    }),
    prisma.expense.findMany({
      where: { institutionId: { in: f.institutionIds }, situacao: { in: ["PENDENTE", "VENCIDA"] } },
      select: { valor: true, valorPago: true },
    }),
  ]);

  const saldoAtual = accounts.reduce((s, a) => s + a.saldoAtual, 0);
  const receitasMes = revenuesInMonth.reduce((s, r) => s + r.valor, 0);
  const despesasMes = expensesInMonth.reduce((s, e) => s + e.valor, 0);
  const aReceber = pendingRevenues.reduce((s, r) => s + (r.valor - r.valorRecebido), 0);
  const aPagar = pendingExpenses.reduce((s, e) => s + (e.valor - e.valorPago), 0);

  return {
    saldoAtual,
    receitasMes,
    despesasMes,
    resultadoMes: receitasMes - despesasMes,
    saldoPrevisto: saldoAtual + aReceber - aPagar,
    contasAPagar: aPagar,
    contasAPagarCount: pendingExpenses.length,
    contasAReceber: aReceber,
    contasAReceberCount: pendingRevenues.length,
  };
}

export async function getReceitasXDespesas(f: DashboardFilters) {
  const [revenues, expenses] = await Promise.all([
    prisma.revenue.findMany({ where: revenueWhere(f), select: { valor: true } }),
    prisma.expense.findMany({ where: expenseWhere(f), select: { valor: true } }),
  ]);
  return [
    {
      name: "Mês selecionado",
      Receitas: revenues.reduce((s, r) => s + r.valor, 0),
      Despesas: expenses.reduce((s, e) => s + e.valor, 0),
    },
  ];
}

export async function getDespesasPorCategoria(f: DashboardFilters) {
  const expenses = await prisma.expense.findMany({
    where: expenseWhere(f),
    select: { valor: true, category: { select: { name: true, color: true } } },
  });
  const byCategory = new Map<string, { name: string; value: number; color: string | null }>();
  for (const e of expenses) {
    const key = e.category.name;
    const existing = byCategory.get(key);
    if (existing) {
      existing.value += e.valor;
    } else {
      byCategory.set(key, { name: key, value: e.valor, color: e.category.color });
    }
  }
  return [...byCategory.values()].sort((a, b) => b.value - a.value);
}

export async function getTopCategorias(f: DashboardFilters, type: "RECEITA" | "DESPESA") {
  if (type === "DESPESA") {
    const data = await getDespesasPorCategoria(f);
    return data.slice(0, 5);
  }
  const revenues = await prisma.revenue.findMany({
    where: revenueWhere(f),
    select: { valor: true, category: { select: { name: true, color: true } } },
  });
  const byCategory = new Map<string, { name: string; value: number; color: string | null }>();
  for (const r of revenues) {
    const key = r.category.name;
    const existing = byCategory.get(key);
    if (existing) {
      existing.value += r.valor;
    } else {
      byCategory.set(key, { name: key, value: r.valor, color: r.category.color });
    }
  }
  return [...byCategory.values()].sort((a, b) => b.value - a.value).slice(0, 5);
}

export async function getEvolucaoMensal(institutionIds: string[], months = 6) {
  const now = new Date();
  const result: { name: string; Receitas: number; Despesas: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i + 1, 0, 23, 59, 59));

    const [revenues, expenses] = await Promise.all([
      prisma.revenue.aggregate({
        where: { institutionId: { in: institutionIds }, date: { gte: start, lte: end } },
        _sum: { valor: true },
      }),
      prisma.expense.aggregate({
        where: { institutionId: { in: institutionIds }, date: { gte: start, lte: end } },
        _sum: { valor: true },
      }),
    ]);

    result.push({
      name: start.toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }),
      Receitas: revenues._sum.valor ?? 0,
      Despesas: expenses._sum.valor ?? 0,
    });
  }

  return result;
}

export async function getComparativoInstituicoes(institutionIds: string[]) {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));

  const institutions = await prisma.institution.findMany({
    where: { id: { in: institutionIds } },
    select: { id: true, name: true },
  });

  const result = [];
  for (const inst of institutions) {
    const [revenues, expenses, accounts] = await Promise.all([
      prisma.revenue.aggregate({
        where: { institutionId: inst.id, date: { gte: start, lte: end } },
        _sum: { valor: true },
      }),
      prisma.expense.aggregate({
        where: { institutionId: inst.id, date: { gte: start, lte: end } },
        _sum: { valor: true },
      }),
      prisma.bankAccount.findMany({
        where: { institutionId: inst.id },
        select: { saldoAtual: true },
      }),
    ]);
    result.push({
      name: inst.name,
      Receitas: revenues._sum.valor ?? 0,
      Despesas: expenses._sum.valor ?? 0,
      Saldo: accounts.reduce((s, a) => s + a.saldoAtual, 0),
    });
  }
  return result;
}
