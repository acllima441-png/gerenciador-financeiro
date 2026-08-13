import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/permissions";
import { UsersTable } from "./users-table";

export default async function UsersPage() {
  const session = await verifySession();
  if (!isAdmin(session)) redirect("/dashboard");

  const [users, institutions] = await Promise.all([
    prisma.user.findMany({ include: { institution: true }, orderBy: { name: "asc" } }),
    prisma.institution.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Usuários</h1>
        <p className="text-muted-foreground">
          Gerencie contas de acesso, perfis e vínculo com instituições.
        </p>
      </div>
      <UsersTable users={users} institutions={institutions} currentUserId={session.userId} />
    </div>
  );
}
