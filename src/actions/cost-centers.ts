"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { canWrite, allowedInstitutionIds } from "@/lib/permissions";

const schema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  institutionId: z.string().min(1, "Instituição é obrigatória"),
});

export type CostCenterFormState = { error?: string } | undefined;

async function assertInstitutionAllowed(
  institutionId: string,
  session: Awaited<ReturnType<typeof verifySession>>,
) {
  const allowed = allowedInstitutionIds(session);
  if (allowed && !allowed.includes(institutionId)) {
    throw new Error("Você não tem acesso a esta instituição.");
  }
}

export async function createCostCenter(
  _prev: CostCenterFormState,
  formData: FormData,
): Promise<CostCenterFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    institutionId: formData.get("institutionId"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  await prisma.costCenter.create({ data: parsed.data });
  revalidatePath("/centros-custo");
}

export async function updateCostCenter(
  id: string,
  _prev: CostCenterFormState,
  formData: FormData,
): Promise<CostCenterFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    institutionId: formData.get("institutionId"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  await prisma.costCenter.update({
    where: { id },
    data: { name: parsed.data.name },
  });
  revalidatePath("/centros-custo");
}

export async function deleteCostCenter(id: string) {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  try {
    await prisma.costCenter.delete({ where: { id } });
    revalidatePath("/centros-custo");
  } catch {
    return {
      error: "Não é possível excluir: existem lançamentos vinculados.",
    };
  }
}
