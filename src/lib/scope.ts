import "server-only";
import { prisma } from "@/lib/prisma";
import type { SessionPayload } from "@/lib/session";
import { allowedInstitutionIds } from "@/lib/permissions";

/** Institutions the user may pick from, plus the id currently selected (via ?instituicaoId=). */
export async function resolveInstitutionScope(
  session: SessionPayload,
  requestedId: string | undefined,
) {
  const allowed = allowedInstitutionIds(session);
  const institutions = await prisma.institution.findMany({
    where: allowed ? { id: { in: allowed } } : undefined,
    orderBy: { name: "asc" },
  });

  const selectedId =
    requestedId && institutions.some((i) => i.id === requestedId)
      ? requestedId
      : institutions[0]?.id;

  return { institutions, selectedId };
}
