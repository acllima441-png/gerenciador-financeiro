import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { canWrite } from "@/lib/permissions";
import { InstitutionSelect } from "@/components/institution-select";
import { syncOverdueExpenses } from "@/actions/expenses";
import { ExpensesTable } from "./expenses-table";
import { ExpenseFilters } from "./expense-filters";
import type { ExpenseStatus, Prisma } from "@prisma/client";

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{
    instituicaoId?: string;
    q?: string;
    situacao?: string;
  }>;
}) {
  const session = await verifySession();
  const { instituicaoId, q, situacao } = await searchParams;
  const { institutions, selectedId } = await resolveInstitutionScope(
    session,
    instituicaoId,
  );

  let expenses: Awaited<ReturnType<typeof fetchExpenses>> = [];
  let bankAccounts: Awaited<ReturnType<typeof fetchBankAccounts>> = [];
  let categories: Awaited<ReturnType<typeof fetchCategories>> = [];
  let costCenters: Awaited<ReturnType<typeof fetchCostCenters>> = [];

  if (selectedId) {
    await syncOverdueExpenses(selectedId);

    const where: Prisma.ExpenseWhereInput = { institutionId: selectedId };
    if (situacao && situacao !== "TODOS") {
      where.situacao = situacao as ExpenseStatus;
    }
    if (q) {
      where.OR = [
        { fornecedor: { contains: q } },
        { description: { contains: q } },
        { documentoFiscal: { contains: q } },
        { numero: { contains: q } },
      ];
    }

    [expenses, bankAccounts, categories, costCenters] = await Promise.all([
      fetchExpenses(where),
      fetchBankAccounts(selectedId),
      fetchCategories(selectedId),
      fetchCostCenters(selectedId),
    ]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Despesas</h1>
          <p className="text-muted-foreground">
            Lançamentos de despesas por instituição.
          </p>
        </div>
        <InstitutionSelect institutions={institutions} selectedId={selectedId} />
      </div>
      {selectedId ? (
        <>
          <ExpenseFilters />
          <ExpensesTable
            expenses={expenses}
            institutionId={selectedId}
            bankAccounts={bankAccounts}
            categories={categories}
            costCenters={costCenters}
            canWrite={canWrite(session)}
          />
        </>
      ) : (
        <p className="text-muted-foreground">
          Nenhuma instituição disponível para o seu usuário.
        </p>
      )}
    </div>
  );
}

function fetchExpenses(where: Prisma.ExpenseWhereInput) {
  return prisma.expense.findMany({
    where,
    include: { attachments: true, category: true, costCenter: true, bankAccount: true },
    orderBy: { dataVencimento: "desc" },
    take: 100,
  });
}

function fetchBankAccounts(institutionId: string) {
  return prisma.bankAccount.findMany({ where: { institutionId }, orderBy: { bank: "asc" } });
}

function fetchCategories(institutionId: string) {
  return prisma.category.findMany({
    where: { institutionId, type: "DESPESA" },
    orderBy: { name: "asc" },
  });
}

function fetchCostCenters(institutionId: string) {
  return prisma.costCenter.findMany({ where: { institutionId }, orderBy: { name: "asc" } });
}
