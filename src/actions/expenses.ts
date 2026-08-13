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
  fornecedor: z.string().min(1, "Fornecedor é obrigatório"),
  categoryId: z.string().min(1, "Categoria é obrigatória"),
  costCenterId: z.string().min(1, "Centro de custo é obrigatório"),
  bankAccountId: z.string().min(1, "Conta bancária é obrigatória"),
  description: z.string().min(1, "Descrição é obrigatória"),
  documentoFiscal: z.string().optional(),
  numero: z.string().optional(),
  valor: z.coerce.number().positive("Informe um valor maior que zero."),
  formaPagamento: z.string().min(1, "Forma de pagamento é obrigatória"),
  dataVencimento: z.string().min(1, "Data de vencimento é obrigatória"),
  dataPagamento: z.string().optional(),
  situacao: z.enum(["PAGA", "PENDENTE", "VENCIDA", "CANCELADA"]),
  observacoes: z.string().optional(),
});

export type ExpenseFormState = { error?: string } | undefined;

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
    fornecedor: formData.get("fornecedor"),
    categoryId: formData.get("categoryId"),
    costCenterId: formData.get("costCenterId"),
    bankAccountId: formData.get("bankAccountId"),
    description: formData.get("description"),
    documentoFiscal: formData.get("documentoFiscal") || undefined,
    numero: formData.get("numero") || undefined,
    valor: formData.get("valor"),
    formaPagamento: formData.get("formaPagamento"),
    dataVencimento: formData.get("dataVencimento"),
    dataPagamento: formData.get("dataPagamento") || undefined,
    situacao: formData.get("situacao"),
    observacoes: formData.get("observacoes") || undefined,
  });
}

export async function createExpense(
  _prev: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = parseInput(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  const valorPago = parsed.data.situacao === "PAGA" ? parsed.data.valor : 0;

  const expense = await prisma.expense.create({
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      dataVencimento: new Date(parsed.data.dataVencimento),
      dataPagamento: parsed.data.dataPagamento
        ? new Date(parsed.data.dataPagamento)
        : null,
      valorPago,
      createdById: session.userId,
    },
  });

  if (valorPago > 0) {
    await prisma.bankAccount.update({
      where: { id: parsed.data.bankAccountId },
      data: { saldoAtual: { decrement: valorPago } },
    });
  }

  const files = formData.getAll("files") as File[];
  await saveAttachments(files, { expenseId: expense.id });

  revalidatePath("/despesas");
  revalidatePath("/dashboard");
  revalidatePath("/contas-pagar");
}

export async function updateExpense(
  id: string,
  _prev: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = parseInput(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  const existing = await prisma.expense.findUniqueOrThrow({ where: { id } });
  const newValorPago = parsed.data.situacao === "PAGA" ? parsed.data.valor : 0;

  await prisma.expense.update({
    where: { id },
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      dataVencimento: new Date(parsed.data.dataVencimento),
      dataPagamento: parsed.data.dataPagamento
        ? new Date(parsed.data.dataPagamento)
        : null,
      valorPago: newValorPago,
    },
  });

  if (existing.valorPago > 0) {
    await prisma.bankAccount.update({
      where: { id: existing.bankAccountId },
      data: { saldoAtual: { increment: existing.valorPago } },
    });
  }
  if (newValorPago > 0) {
    await prisma.bankAccount.update({
      where: { id: parsed.data.bankAccountId },
      data: { saldoAtual: { decrement: newValorPago } },
    });
  }

  const files = formData.getAll("files") as File[];
  await saveAttachments(files, { expenseId: id });

  revalidatePath("/despesas");
  revalidatePath("/dashboard");
  revalidatePath("/contas-pagar");
}

export async function deleteExpense(id: string) {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const existing = await prisma.expense.findUnique({ where: { id } });
  if (!existing) return;

  if (existing.valorPago > 0) {
    await prisma.bankAccount.update({
      where: { id: existing.bankAccountId },
      data: { saldoAtual: { increment: existing.valorPago } },
    });
  }

  await prisma.expense.delete({ where: { id } });
  revalidatePath("/despesas");
  revalidatePath("/dashboard");
  revalidatePath("/contas-pagar");
}

export async function removeExpenseAttachment(id: string) {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };
  await deleteAttachment(id);
  revalidatePath("/despesas");
}

/** Marks overdue pending expenses as VENCIDA. Cheap enough to call opportunistically. */
export async function syncOverdueExpenses(institutionId: string) {
  // dataVencimento is a date-only value stored at UTC midnight; a bill due
  // "today" must not be flagged overdue until tomorrow starts.
  const startOfTodayUTC = new Date();
  startOfTodayUTC.setUTCHours(0, 0, 0, 0);

  await prisma.expense.updateMany({
    where: {
      institutionId,
      situacao: "PENDENTE",
      dataVencimento: { lt: startOfTodayUTC },
    },
    data: { situacao: "VENCIDA" },
  });
}
