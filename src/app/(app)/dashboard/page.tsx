import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { allowedInstitutionIds } from "@/lib/permissions";
import {
  getDashboardCards,
  getReceitasXDespesas,
  getDespesasPorCategoria,
  getTopCategorias,
  getEvolucaoMensal,
  getComparativoInstituicoes,
  type DashboardFilters,
} from "@/lib/dashboard";
import { getCashFlow } from "@/lib/cashflow";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardCards } from "./dashboard-cards";
import { DashboardInstitutionSelect, ALL_INSTITUTIONS } from "./dashboard-institution-select";
import { DashboardFilters as DashboardFiltersBar } from "./dashboard-filters";
import { DashboardAlerts, buildAlerts } from "./dashboard-alerts";
import {
  ReceitasDespesasChart,
  EvolucaoMensalChart,
  ComparativoInstituicoesChart,
  CategoriaBarChart,
} from "./charts";
import { CashflowChart } from "../fluxo-caixa/cashflow-chart";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    instituicaoId?: string;
    mes?: string;
    contaId?: string;
    categoriaId?: string;
    centroCustoId?: string;
    situacao?: string;
    responsavelId?: string;
  }>;
}) {
  const session = await verifySession();
  const sp = await searchParams;

  const allowed = allowedInstitutionIds(session);
  const institutions = await prisma.institution.findMany({
    where: allowed ? { id: { in: allowed } } : undefined,
    orderBy: { name: "asc" },
  });

  if (institutions.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">
          Nenhuma instituição disponível para o seu usuário.
        </p>
      </div>
    );
  }

  const defaultInstSelection =
    institutions.length > 1 ? ALL_INSTITUTIONS : institutions[0].id;
  const instSelection =
    sp.instituicaoId &&
    (sp.instituicaoId === ALL_INSTITUTIONS ||
      institutions.some((i) => i.id === sp.instituicaoId))
      ? sp.instituicaoId
      : defaultInstSelection;

  const institutionIds =
    instSelection === ALL_INSTITUTIONS
      ? institutions.map((i) => i.id)
      : [instSelection];

  const now = new Date();
  const monthParam = sp.mes ?? now.toISOString().slice(0, 7);
  const [year, month] = monthParam.split("-").map(Number);
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const monthEnd = new Date(Date.UTC(year, month, 0, 23, 59, 59));

  const filters: DashboardFilters = {
    institutionIds,
    monthStart,
    monthEnd,
    bankAccountId: sp.contaId,
    categoryId: sp.categoriaId,
    costCenterId: sp.centroCustoId,
    situacao: sp.situacao,
    responsavelId: sp.responsavelId,
  };

  const [
    cards,
    receitasXDespesas,
    despesasPorCategoria,
    topDespesas,
    topReceitas,
    evolucaoMensal,
    cashFlowDays,
    comparativo,
    bankAccounts,
    categories,
    costCenters,
    users,
  ] = await Promise.all([
    getDashboardCards(filters),
    getReceitasXDespesas(filters),
    getDespesasPorCategoria(filters),
    getTopCategorias(filters, "DESPESA"),
    getTopCategorias(filters, "RECEITA"),
    getEvolucaoMensal(institutionIds),
    getCashFlowForInstitutions(institutionIds, monthStart, monthEnd),
    institutionIds.length > 1 ? getComparativoInstituicoes(institutionIds) : null,
    prisma.bankAccount.findMany({ where: { institutionId: { in: institutionIds } } }),
    prisma.category.findMany({ where: { institutionId: { in: institutionIds } } }),
    prisma.costCenter.findMany({ where: { institutionId: { in: institutionIds } } }),
    prisma.user.findMany({
      where: { OR: [{ institutionId: { in: institutionIds } }, { role: "ADMIN" }] },
    }),
  ]);

  const alertsData = await getAlertsData(institutionIds);
  const alerts = buildAlerts(alertsData);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground">Visão executiva das finanças.</p>
        </div>
        <DashboardInstitutionSelect institutions={institutions} selected={instSelection} />
      </div>

      <DashboardFiltersBar
        bankAccounts={bankAccounts}
        categories={categories}
        costCenters={costCenters}
        users={users}
        month={monthParam}
      />

      <DashboardAlerts alerts={alerts} />

      <DashboardCards
        cards={cards}
        fluxoCaixaMes={receitasXDespesas[0].Receitas - receitasXDespesas[0].Despesas}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Receitas x Despesas</CardTitle>
          </CardHeader>
          <CardContent>
            <ReceitasDespesasChart data={receitasXDespesas} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Evolução Mensal (6 meses)</CardTitle>
          </CardHeader>
          <CardContent>
            <EvolucaoMensalChart data={evolucaoMensal} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fluxo de Caixa Diário</CardTitle>
        </CardHeader>
        <CardContent>
          <CashflowChart data={cashFlowDays} />
        </CardContent>
      </Card>

      {comparativo && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Comparativo entre Instituições</CardTitle>
          </CardHeader>
          <CardContent>
            <ComparativoInstituicoesChart data={comparativo} />
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Despesas por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            {despesasPorCategoria.length > 0 ? (
              <CategoriaBarChart data={despesasPorCategoria} />
            ) : (
              <p className="text-sm text-muted-foreground">Sem dados no período.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Categorias de Despesas</CardTitle>
          </CardHeader>
          <CardContent>
            {topDespesas.length > 0 ? (
              <CategoriaBarChart data={topDespesas} />
            ) : (
              <p className="text-sm text-muted-foreground">Sem dados no período.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Categorias de Receitas</CardTitle>
          </CardHeader>
          <CardContent>
            {topReceitas.length > 0 ? (
              <CategoriaBarChart data={topReceitas} />
            ) : (
              <p className="text-sm text-muted-foreground">Sem dados no período.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

async function getCashFlowForInstitutions(
  institutionIds: string[],
  start: Date,
  end: Date,
) {
  if (institutionIds.length === 1) {
    return getCashFlow(institutionIds[0], start, end);
  }
  const perInstitution = await Promise.all(
    institutionIds.map((id) => getCashFlow(id, start, end)),
  );
  const merged = new Map<string, { date: string; entradas: number; saidas: number; saldoDia: number; saldoAcumulado: number }>();
  for (const series of perInstitution) {
    for (const day of series) {
      const existing = merged.get(day.date);
      if (existing) {
        existing.entradas += day.entradas;
        existing.saidas += day.saidas;
        existing.saldoDia += day.saldoDia;
        existing.saldoAcumulado += day.saldoAcumulado;
      } else {
        merged.set(day.date, { ...day });
      }
    }
  }
  return [...merged.values()].sort((a, b) => a.date.localeCompare(b.date));
}

async function getAlertsData(institutionIds: string[]) {
  const startOfTodayUTC = new Date();
  startOfTodayUTC.setUTCHours(0, 0, 0, 0);
  const in7Days = new Date(startOfTodayUTC.getTime() + 7 * 86400000);

  const [overdue, dueSoon, accounts] = await Promise.all([
    prisma.expense.findMany({
      where: { institutionId: { in: institutionIds }, situacao: "VENCIDA" },
      select: { valor: true, valorPago: true },
    }),
    prisma.expense.count({
      where: {
        institutionId: { in: institutionIds },
        situacao: "PENDENTE",
        dataVencimento: { gte: startOfTodayUTC, lte: in7Days },
      },
    }),
    prisma.bankAccount.findMany({
      where: { institutionId: { in: institutionIds }, saldoAtual: { lt: 0 } },
      select: { bank: true, conta: true, saldoAtual: true },
    }),
  ]);

  return {
    overdueCount: overdue.length,
    overdueTotal: overdue.reduce((s, e) => s + (e.valor - e.valorPago), 0),
    dueSoonCount: dueSoon,
    lowBalanceAccounts: accounts,
  };
}
