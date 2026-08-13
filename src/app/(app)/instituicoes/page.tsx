import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { isAdmin } from "@/lib/permissions";
import { InstitutionsTable } from "./institutions-table";

export default async function InstitutionsPage() {
  const session = await verifySession();
  if (!isAdmin(session)) redirect("/dashboard");

  const institutions = await prisma.institution.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Instituições</h1>
        <p className="text-muted-foreground">
          Cadastro das instituições geridas pelo sistema.
        </p>
      </div>
      <InstitutionsTable institutions={institutions} />
    </div>
  );
}
