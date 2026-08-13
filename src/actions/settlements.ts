"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { canSettle, allowedInstitutionIds } from "@/lib/permissions";

const settleSchema = z.object({
  valor: z.coerce.number().positive("Informe um valor maior que zero."),
  data: z.string().min(1),
});

export type SettleFormState = { error?: string } | undefined;

async function assertInstitutionAllowed(
  institutionId: string,
  session: Awaited<ReturnType<typeof verifySession>>,
) {
  const allowed = allowedInstitutionIds(session);
  if (allowed && !allowed.includes(institutionId)) {
    throw new Error("Você não tem acesso a esta instituição.");
  }
}

export async function settleExpense(
  id: string,
  _prev: SettleFormState,
  formData: FormData,
): Promise<SettleFormState> {
  const session = await verifySession();
  if (!canSettle(session)) return { error: "Sem permissão para esta ação." };

  const parsed = settleSchema.safeParse({
    valor: formData.get("valor"),
    data: formData.get("data"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const expense = await prisma.expense.findUniqueOrThrow({ where: { id } });
  await assertInstitutionAllowed(expense.institutionId, session);

  const remaining = expense.valor - expense.valorPago;
  if (parsed.data.valor > remaining + 0.005) {
    return {
      error: `O valor informado excede o saldo em aberto (${remaining.toFixed(2)}).`,
    };
  }

  const newValorPago = expense.valorPago + parsed.data.valor;
  const isFull = newValorPago >= expense.valor - 0.005;

  await prisma.expense.update({
    where: { id },
    data: {
      valorPago: newValorPago,
      situacao: isFull ? "PAGA" : expense.situacao,
      dataPagamento: isFull ? new Date(parsed.data.data) : expense.dataPagamento,
    },
  });

  await prisma.bankAccount.update({
    where: { id: expense.bankAccountId },
    data: { saldoAtual: { decrement: parsed.data.valor } },
  });

  revalidatePath("/contas-pagar");
  revalidatePath("/despesas");
  revalidatePath("/dashboard");
}

export async function settleRevenue(
  id: string,
  _prev: SettleFormState,
  formData: FormData,
): Promise<SettleFormState> {
  const session = await verifySession();
  if (!canSettle(session)) return { error: "Sem permissão para esta ação." };

  const parsed = settleSchema.safeParse({
    valor: formData.get("valor"),
    data: formData.get("data"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const revenue = await prisma.revenue.findUniqueOrThrow({ where: { id } });
  await assertInstitutionAllowed(revenue.institutionId, session);

  const remaining = revenue.valor - revenue.valorRecebido;
  if (parsed.data.valor > remaining + 0.005) {
    return {
      error: `O valor informado excede o saldo em aberto (${remaining.toFixed(2)}).`,
    };
  }

  const newValorRecebido = revenue.valorRecebido + parsed.data.valor;
  const isFull = newValorRecebido >= revenue.valor - 0.005;

  await prisma.revenue.update({
    where: { id },
    data: {
      valorRecebido: newValorRecebido,
      situacao: isFull ? "RECEBIDO" : revenue.situacao,
    },
  });

  await prisma.bankAccount.update({
    where: { id: revenue.bankAccountId },
    data: { saldoAtual: { increment: parsed.data.valor } },
  });

  revalidatePath("/contas-receber");
  revalidatePath("/receitas");
  revalidatePath("/dashboard");
}
