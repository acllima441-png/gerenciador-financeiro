import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { canWrite } from "@/lib/permissions";
import { InstitutionSelect } from "@/components/institution-select";
import { BankAccountsList } from "./bank-accounts-list";

export default async function BankAccountsPage({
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

  const accounts = selectedId
    ? await prisma.bankAccount.findMany({
        where: { institutionId: selectedId },
        orderBy: { bank: "asc" },
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Contas Bancárias</h1>
          <p className="text-muted-foreground">
            Gerencie contas, saldos e transferências entre contas.
          </p>
        </div>
        <InstitutionSelect institutions={institutions} selectedId={selectedId} />
      </div>
      {selectedId ? (
        <BankAccountsList
          accounts={accounts}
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
