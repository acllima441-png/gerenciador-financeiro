import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { canSettle } from "@/lib/permissions";
import { InstitutionSelect } from "@/components/institution-select";
import { ContasReceberTable } from "./contas-receber-table";

export default async function ContasReceberPage({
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

  const revenues = selectedId ? await fetchRevenues(selectedId) : [];
  const totalAberto = revenues.reduce((sum, r) => sum + (r.valor - r.valorRecebido), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Contas a Receber</h1>
          <p className="text-muted-foreground">
            Em aberto: {revenues.length} · Total{" "}
            {totalAberto.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          </p>
        </div>
        <InstitutionSelect institutions={institutions} selectedId={selectedId} />
      </div>
      {selectedId ? (
        <ContasReceberTable revenues={revenues} canSettle={canSettle(session)} />
      ) : (
        <p className="text-muted-foreground">
          Nenhuma instituição disponível para o seu usuário.
        </p>
      )}
    </div>
  );
}

function fetchRevenues(institutionId: string) {
  return prisma.revenue.findMany({
    where: { institutionId, situacao: "PENDENTE" },
    include: { category: true, costCenter: true, bankAccount: true },
    orderBy: { date: "asc" },
  });
}
