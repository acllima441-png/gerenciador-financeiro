import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { canWrite } from "@/lib/permissions";
import { InstitutionSelect } from "@/components/institution-select";
import { CategoriesTable } from "./categories-table";

export default async function CategoriesPage({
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

  const categories = selectedId
    ? await prisma.category.findMany({
        where: { institutionId: selectedId },
        orderBy: { name: "asc" },
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Categorias</h1>
          <p className="text-muted-foreground">
            Classifique receitas e despesas por categoria e subcategoria.
          </p>
        </div>
        <InstitutionSelect institutions={institutions} selectedId={selectedId} />
      </div>
      {selectedId ? (
        <CategoriesTable
          categories={categories}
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
