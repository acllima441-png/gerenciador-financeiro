"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { canWrite, allowedInstitutionIds } from "@/lib/permissions";

const schema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  institutionId: z.string().min(1, "Instituição é obrigatória"),
  type: z.enum(["RECEITA", "DESPESA"]),
  icon: z.string().optional(),
  color: z.string().optional(),
  parentId: z.string().optional(),
});

export type CategoryFormState = { error?: string } | undefined;

async function assertInstitutionAllowed(
  institutionId: string,
  session: Awaited<ReturnType<typeof verifySession>>,
) {
  const allowed = allowedInstitutionIds(session);
  if (allowed && !allowed.includes(institutionId)) {
    throw new Error("Você não tem acesso a esta instituição.");
  }
}

function parseInput(formData: FormData) {
  return schema.safeParse({
    name: formData.get("name"),
    institutionId: formData.get("institutionId"),
    type: formData.get("type"),
    icon: formData.get("icon") || undefined,
    color: formData.get("color") || undefined,
    parentId: formData.get("parentId") || undefined,
  });
}

export async function createCategory(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = parseInput(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  await prisma.category.create({
    data: {
      ...parsed.data,
      parentId: parsed.data.parentId || null,
    },
  });
  revalidatePath("/categorias");
}

export async function updateCategory(
  id: string,
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = parseInput(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  await prisma.category.update({
    where: { id },
    data: {
      name: parsed.data.name,
      type: parsed.data.type,
      icon: parsed.data.icon,
      color: parsed.data.color,
      parentId: parsed.data.parentId || null,
    },
  });
  revalidatePath("/categorias");
}

export async function deleteCategory(id: string) {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  try {
    await prisma.category.delete({ where: { id } });
    revalidatePath("/categorias");
  } catch {
    return {
      error: "Não é possível excluir: existem lançamentos ou subcategorias vinculados.",
    };
  }
}
