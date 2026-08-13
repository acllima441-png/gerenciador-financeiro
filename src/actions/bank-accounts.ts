"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { canWrite, allowedInstitutionIds } from "@/lib/permissions";

const schema = z.object({
  institutionId: z.string().min(1, "Instituição é obrigatória"),
  bank: z.string().min(1, "Banco é obrigatório"),
  agencia: z.string().min(1, "Agência é obrigatória"),
  conta: z.string().min(1, "Conta é obrigatória"),
  pix: z.string().optional(),
  saldoInicial: z.coerce.number(),
});

export type BankAccountFormState = { error?: string } | undefined;

async function assertInstitutionAllowed(
  institutionId: string,
  session: Awaited<ReturnType<typeof verifySession>>,
) {
  const allowed = allowedInstitutionIds(session);
  if (allowed && !allowed.includes(institutionId)) {
    throw new Error("Você não tem acesso a esta instituição.");
  }
}

export async function createBankAccount(
  _prev: BankAccountFormState,
  formData: FormData,
): Promise<BankAccountFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = schema.safeParse({
    institutionId: formData.get("institutionId"),
    bank: formData.get("bank"),
    agencia: formData.get("agencia"),
    conta: formData.get("conta"),
    pix: formData.get("pix") || undefined,
    saldoInicial: formData.get("saldoInicial") || 0,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  await prisma.bankAccount.create({
    data: { ...parsed.data, saldoAtual: parsed.data.saldoInicial },
  });
  revalidatePath("/contas-bancarias");
}

export async function updateBankAccount(
  id: string,
  _prev: BankAccountFormState,
  formData: FormData,
): Promise<BankAccountFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = schema.safeParse({
    institutionId: formData.get("institutionId"),
    bank: formData.get("bank"),
    agencia: formData.get("agencia"),
    conta: formData.get("conta"),
    pix: formData.get("pix") || undefined,
    saldoInicial: formData.get("saldoInicial") || 0,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  await assertInstitutionAllowed(parsed.data.institutionId, session);

  const existing = await prisma.bankAccount.findUniqueOrThrow({ where: { id } });
  const delta = parsed.data.saldoInicial - existing.saldoInicial;

  await prisma.bankAccount.update({
    where: { id },
    data: {
      bank: parsed.data.bank,
      agencia: parsed.data.agencia,
      conta: parsed.data.conta,
      pix: parsed.data.pix,
      saldoInicial: parsed.data.saldoInicial,
      saldoAtual: existing.saldoAtual + delta,
    },
  });
  revalidatePath("/contas-bancarias");
}

export async function deleteBankAccount(id: string) {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  try {
    await prisma.bankAccount.delete({ where: { id } });
    revalidatePath("/contas-bancarias");
  } catch {
    return {
      error: "Não é possível excluir: existem lançamentos vinculados a esta conta.",
    };
  }
}

const transferSchema = z.object({
  fromAccountId: z.string().min(1),
  toAccountId: z.string().min(1),
  valor: z.coerce.number().positive("Informe um valor maior que zero."),
  date: z.string().min(1),
  description: z.string().optional(),
});

export type TransferFormState = { error?: string } | undefined;

export async function createTransfer(
  _prev: TransferFormState,
  formData: FormData,
): Promise<TransferFormState> {
  const session = await verifySession();
  if (!canWrite(session)) return { error: "Sem permissão para esta ação." };

  const parsed = transferSchema.safeParse({
    fromAccountId: formData.get("fromAccountId"),
    toAccountId: formData.get("toAccountId"),
    valor: formData.get("valor"),
    date: formData.get("date"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  if (parsed.data.fromAccountId === parsed.data.toAccountId) {
    return { error: "Selecione contas diferentes para a transferência." };
  }

  const [fromAccount, toAccount] = await Promise.all([
    prisma.bankAccount.findUniqueOrThrow({ where: { id: parsed.data.fromAccountId } }),
    prisma.bankAccount.findUniqueOrThrow({ where: { id: parsed.data.toAccountId } }),
  ]);
  await assertInstitutionAllowed(fromAccount.institutionId, session);
  await assertInstitutionAllowed(toAccount.institutionId, session);

  await prisma.$transaction([
    prisma.bankTransfer.create({
      data: {
        fromAccountId: parsed.data.fromAccountId,
        toAccountId: parsed.data.toAccountId,
        valor: parsed.data.valor,
        date: new Date(parsed.data.date),
        description: parsed.data.description,
      },
    }),
    prisma.bankAccount.update({
      where: { id: parsed.data.fromAccountId },
      data: { saldoAtual: { decrement: parsed.data.valor } },
    }),
    prisma.bankAccount.update({
      where: { id: parsed.data.toAccountId },
      data: { saldoAtual: { increment: parsed.data.valor } },
    }),
  ]);

  revalidatePath("/contas-bancarias");
}
