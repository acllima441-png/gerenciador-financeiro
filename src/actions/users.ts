"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/permissions";

const baseSchema = {
  name: z.string().min(2, "Nome é obrigatório"),
  email: z.string().email("E-mail inválido"),
  role: z.enum(["ADMIN", "FINANCEIRO", "TESOURARIA", "CONSULTA"]),
  institutionId: z.string().optional(),
};

const createSchema = z.object({
  ...baseSchema,
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
});

const updateSchema = z.object({
  ...baseSchema,
  password: z.string().min(6).optional().or(z.literal("")),
});

export type UserFormState = { error?: string } | undefined;

async function requireAdmin() {
  const session = await verifySession();
  if (!isAdmin(session)) {
    throw new Error("Apenas administradores podem gerenciar usuários.");
  }
  return session;
}

export async function createUser(
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  await requireAdmin();

  const parsed = createSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    institutionId: formData.get("institutionId") || undefined,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  if (parsed.data.role !== "ADMIN" && !parsed.data.institutionId) {
    return { error: "Selecione uma instituição para este perfil." };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { error: "Já existe um usuário com este e-mail." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      institutionId: parsed.data.role === "ADMIN" ? null : parsed.data.institutionId,
      passwordHash,
    },
  });

  revalidatePath("/usuarios");
}

export async function updateUser(
  id: string,
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  await requireAdmin();

  const parsed = updateSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    institutionId: formData.get("institutionId") || undefined,
    password: formData.get("password") || "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  if (parsed.data.role !== "ADMIN" && !parsed.data.institutionId) {
    return { error: "Selecione uma instituição para este perfil." };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing && existing.id !== id) {
    return { error: "Já existe um usuário com este e-mail." };
  }

  await prisma.user.update({
    where: { id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      institutionId: parsed.data.role === "ADMIN" ? null : parsed.data.institutionId,
      ...(parsed.data.password ? { passwordHash: await bcrypt.hash(parsed.data.password, 10) } : {}),
    },
  });

  revalidatePath("/usuarios");
}

export async function deleteUser(id: string) {
  const session = await requireAdmin();
  if (session.userId === id) {
    return { error: "Você não pode excluir seu próprio usuário." };
  }
  try {
    await prisma.user.delete({ where: { id } });
    revalidatePath("/usuarios");
  } catch {
    return { error: "Não é possível excluir este usuário." };
  }
}
