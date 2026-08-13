import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { canSettle } from "@/lib/permissions";
import { InstitutionSelect } from "@/components/institution-select";
import { syncOverdueExpenses } from "@/actions/expenses";
import { ContasPagarTable } from "./contas-pagar-table";

export default async function ContasPagarPage({
  searchParams,
}: {
  searchParams: Promise<{ instituicaoId?: string }>;
}) {
  const session = await verifySession();
  const { instituicaoId } = await searchParams;
  const { institutions, selectedId } = await resolveInstitutionScope(
    session,
    instituicaoId,
  );

  let expenses: Awaited<ReturnType<typeof fetchExpenses>> = [];
  if (selectedId) {
    await syncOverdueExpenses(selectedId);
    expenses = await fetchExpenses(selectedId);
  }

  const totalAberto = expenses.reduce((sum, e) => sum + (e.valor - e.valorPago), 0);
  const totalVencido = expenses
    .filter((e) => e.situacao === "VENCIDA")
    .reduce((sum, e) => sum + (e.valor - e.valorPago), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Contas a Pagar</h1>
          <p className="text-muted-foreground">
            Em aberto: {expenses.length} · Total {totalAberto.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            {totalVencido > 0 && (
              <span className="text-destructive">
                {" "}
                · Vencido {totalVencido.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </span>
            )}
          </p>
        </div>
        <InstitutionSelect institutions={institutions} selectedId={selectedId} />
      </div>
      {selectedId ? (
        <ContasPagarTable expenses={expenses} canSettle={canSettle(session)} />
      ) : (
        <p className="text-muted-foreground">
          Nenhuma instituição disponível para o seu usuário.
        </p>
      )}
    </div>
  );
}

function fetchExpenses(institutionId: string) {
  return prisma.expense.findMany({
    where: { institutionId, situacao: { in: ["PENDENTE", "VENCIDA"] } },
    include: { category: true, costCenter: true, bankAccount: true },
    orderBy: { dataVencimento: "asc" },
  });
}
