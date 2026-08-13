import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { canWrite } from "@/lib/permissions";
import { InstitutionSelect } from "@/components/institution-select";
import { CostCentersTable } from "./cost-centers-table";

export default async function CostCentersPage({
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

  const costCenters = selectedId
    ? await prisma.costCenter.findMany({
        where: { institutionId: selectedId },
        orderBy: { name: "asc" },
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Centros de Custo</h1>
          <p className="text-muted-foreground">
            Organize os lançamentos por área ou finalidade.
          </p>
        </div>
        <InstitutionSelect institutions={institutions} selectedId={selectedId} />
      </div>
      {selectedId ? (
        <CostCentersTable
          costCenters={costCenters}
          institutionId={selectedId}
          canWrite={canWrite(session)}
        />
      ) : (
        <p className="text-muted-foreground">
          Nenhuma instituição disponível para o seu usuário.
        </p>
      )}
    </div>
  );
}
