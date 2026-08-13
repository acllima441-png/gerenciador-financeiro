import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { canWrite } from "@/lib/permissions";
import { InstitutionSelect } from "@/components/institution-select";
import { RevenuesTable } from "./revenues-table";
import { RevenueFilters } from "./revenue-filters";
import type { Prisma, RevenueStatus } from "@prisma/client";

export default async function RevenuesPage({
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

  let revenues: Awaited<ReturnType<typeof fetchRevenues>> = [];
  let bankAccounts: Awaited<ReturnType<typeof fetchBankAccounts>> = [];
  let categories: Awaited<ReturnType<typeof fetchCategories>> = [];
  let costCenters: Awaited<ReturnType<typeof fetchCostCenters>> = [];

  if (selectedId) {
    const where: Prisma.RevenueWhereInput = { institutionId: selectedId };
    if (situacao && situacao !== "TODOS") {
      where.situacao = situacao as RevenueStatus;
    }
    if (q) {
      where.OR = [
        { origem: { contains: q } },
        { description: { contains: q } },
        { documento: { contains: q } },
        { numero: { contains: q } },
      ];
    }

    [revenues, bankAccounts, categories, costCenters] = await Promise.all([
      fetchRevenues(where),
      fetchBankAccounts(selectedId),
      fetchCategories(selectedId),
      fetchCostCenters(selectedId),
    ]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Receitas</h1>
          <p className="text-muted-foreground">
            Lançamentos de receitas por instituição.
          </p>
        </div>
        <InstitutionSelect institutions={institutions} selectedId={selectedId} />
      </div>
      {selectedId ? (
        <>
          <RevenueFilters />
          <RevenuesTable
            revenues={revenues}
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

function fetchRevenues(where: Prisma.RevenueWhereInput) {
  return prisma.revenue.findMany({
    where,
    include: { attachments: true, category: true, costCenter: true, bankAccount: true },
    orderBy: { date: "desc" },
    take: 100,
  });
}

function fetchBankAccounts(institutionId: string) {
  return prisma.bankAccount.findMany({ where: { institutionId }, orderBy: { bank: "asc" } });
}

function fetchCategories(institutionId: string) {
  return prisma.category.findMany({
    where: { institutionId, type: "RECEITA" },
    orderBy: { name: "asc" },
  });
}

function fetchCostCenters(institutionId: string) {
  return prisma.costCenter.findMany({ where: { institutionId }, orderBy: { name: "asc" } });
}
