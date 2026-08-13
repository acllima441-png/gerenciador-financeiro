import type { Role } from "@prisma/client";
import type { SessionPayload } from "@/lib/session";

export const CAN_WRITE: Role[] = ["ADMIN", "FINANCEIRO", "TESOURARIA"];
export const CAN_SETTLE: Role[] = ["ADMIN", "TESOURARIA", "FINANCEIRO"];
export const ADMIN_ONLY: Role[] = ["ADMIN"];

export function canWrite(session: SessionPayload | null) {
  return !!session && CAN_WRITE.includes(session.role);
}

export function canSettle(session: SessionPayload | null) {
  return !!session && CAN_SETTLE.includes(session.role);
}

export function isAdmin(session: SessionPayload | null) {
  return !!session && session.role === "ADMIN";
}

/** Institutions the session's user is allowed to view. `null` means all (admin). */
export function allowedInstitutionIds(session: SessionPayload): string[] | null {
  if (session.role === "ADMIN") return null;
  return session.institutionId ? [session.institutionId] : [];
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrador",
  FINANCEIRO: "Financeiro",
  TESOURARIA: "Tesouraria",
  CONSULTA: "Consulta",
};
