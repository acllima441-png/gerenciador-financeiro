"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/permissions";

const institutionSchema = z.object({
  name: z.string().min(2, "Nome é obrigatório"),
  cnpj: z.string().min(1, "CNPJ é obrigatório"),
  address: z.string().min(1, "Endereço é obrigatório"),
  responsavel: z.string().min(1, "Responsável é obrigatório"),
});

export type InstitutionFormState = { error?: string } | undefined;

async function requireAdmin() {
  const session = await verifySession();
  if (!isAdmin(session)) {
    throw new Error("Apenas administradores podem gerenciar instituições.");
  }
  return session;
}

export async function createInstitution(
  _prev: InstitutionFormState,
  formData: FormData,
): Promise<InstitutionFormState> {
  await requireAdmin();

  const parsed = institutionSchema.safeParse({
    name: formData.get("name"),
    cnpj: formData.get("cnpj"),
    address: formData.get("address"),
    responsavel: formData.get("responsavel"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.institution.create({ data: parsed.data });
  revalidatePath("/instituicoes");
}

export async function updateInstitution(
  id: string,
  _prev: InstitutionFormState,
  formData: FormData,
): Promise<InstitutionFormState> {
  await requireAdmin();

  const parsed = institutionSchema.safeParse({
    name: formData.get("name"),
    cnpj: formData.get("cnpj"),
    address: formData.get("address"),
    responsavel: formData.get("responsavel"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.institution.update({ where: { id }, data: parsed.data });
  revalidatePath("/instituicoes");
}

export async function deleteInstitution(id: string) {
  await requireAdmin();
  try {
    await prisma.institution.delete({ where: { id } });
    revalidatePath("/instituicoes");
  } catch {
    return {
      error:
        "Não é possível excluir: existem registros vinculados a esta instituição.",
    };
  }
}
