"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { canWrite, allowedInstitutionIds } from "@/lib/permissions";
import { saveAttachments, deleteAttachment } from "@/lib/attachments";

const schema = z.object({
  date: z.string().min(1, "Data é obrigatória"),
  institutionId: z.string().min(1, "Instituição é obrigatória"),
  bankAccountId: z.string().min(1, "Conta bancária é obrigatória"),
  origem: z.string().min(1, "Origem é obrigatória"),
  categoryId: z.string().min(1, "Categoria é obrigatória"),
  costCenterId: z.string().min(1, "Centro de custo é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
  documento: z.string().optional(),
  numero: z.string().optional(),
  valor: z.coerce.number().positive("Informe um valor maior que zero."),
  formaRecebimento: z.string().min(1, "Forma de recebimento é obrigatória"),
  situacao: z.enum(["RECEBIDO", "PENDENTE", "CANCELADO"]),
  observacoes: z.string().optional(),
});

export type RevenueFormState = { error?: string } | undefined;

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
    date: formData.get("date"),
    institutionId: formData.get("institutionId"),
    bankAccountId: formData.get("bankAccountId"),
    origem: formData.get("origem"),
    categoryId: formData.get("categoryId"),
    costCenterId: formData.get("costCenterId"),
    description: formData.get("description"),
    documento: formData.get("documento") || undefined,
    numero: formData.get("numero") || undefined,
    valor: formData.get("valor"),
    formaRecebimento: formData.get("formaRecebimento"),
    situacao: formData.get("situacao"),
    observacoes: formData.get("observacoes") || undefined,
  });
}

export async function createRevenue(
  _prev: RevenueFormState,
  formData: FormData,
): Promise<RevenueFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = parseInput(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  const valorRecebido =
    parsed.data.situacao === "RECEBIDO" ? parsed.data.valor : 0;

  const revenue = await prisma.revenue.create({
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      valorRecebido,
      createdById: session.userId,
    },
  });

  if (valorRecebido > 0) {
    await prisma.bankAccount.update({
      where: { id: parsed.data.bankAccountId },
      data: { saldoAtual: { increment: valorRecebido } },
    });
  }

  const files = formData.getAll("files") as File[];
  await saveAttachments(files, { revenueId: revenue.id });

  revalidatePath("/receitas");
  revalidatePath("/dashboard");
  revalidatePath("/contas-receber");
}

export async function updateRevenue(
  id: string,
  _prev: RevenueFormState,
  formData: FormData,
): Promise<RevenueFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = parseInput(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  const existing = await prisma.revenue.findUniqueOrThrow({ where: { id } });
  const newValorRecebido =
    parsed.data.situacao === "RECEBIDO" ? parsed.data.valor : 0;

  await prisma.revenue.update({
    where: { id },
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      valorRecebido: newValorRecebido,
    },
  });

  // Adjust bank balances: reverse old effect, apply new effect.
  if (existing.valorRecebido > 0) {
    await prisma.bankAccount.update({
      where: { id: existing.bankAccountId },
      data: { saldoAtual: { decrement: existing.valorRecebido } },
    });
  }
  if (newValorRecebido > 0) {
    await prisma.bankAccount.update({
      where: { id: parsed.data.bankAccountId },
      data: { saldoAtual: { increment: newValorRecebido } },
    });
  }

  const files = formData.getAll("files") as File[];
  await saveAttachments(files, { revenueId: id });

  revalidatePath("/receitas");
  revalidatePath("/dashboard");
  revalidatePath("/contas-receber");
}

export async function deleteRevenue(id: string) {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const existing = await prisma.revenue.findUnique({ where: { id } });
  if (!existing) return;

  if (existing.valorRecebido > 0) {
    await prisma.bankAccount.update({
      where: { id: existing.bankAccountId },
      data: { saldoAtual: { decrement: existing.valorRecebido } },
    });
  }

  await prisma.revenue.delete({ where: { id } });
  revalidatePath("/receitas");
  revalidatePath("/dashboard");
  revalidatePath("/contas-receber");
}

export async function removeRevenueAttachment(id: string) {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };
  await deleteAttachment(id);
  revalidatePath("/receitas");
}
