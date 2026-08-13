import { readFile } from "fs/promises";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { allowedInstitutionIds } from "@/lib/permissions";
import { attachmentAbsolutePath } from "@/lib/attachments";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) {
    return new Response("Não autorizado.", { status: 401 });
  }

  const { id } = await params;
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    include: {
      revenue: { select: { institutionId: true } },
      expense: { select: { institutionId: true } },
    },
  });
  if (!attachment) {
    return new Response("Anexo não encontrado.", { status: 404 });
  }

  const institutionId =
    attachment.revenue?.institutionId ?? attachment.expense?.institutionId;
  const allowed = allowedInstitutionIds(session);
  if (allowed && institutionId && !allowed.includes(institutionId)) {
    return new Response("Não autorizado.", { status: 403 });
  }

  try {
    const buffer = await readFile(attachmentAbsolutePath(attachment.path));
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": attachment.mimetype,
        "Content-Disposition": `inline; filename="${encodeURIComponent(attachment.filename)}"`,
      },
    });
  } catch {
    return new Response("Arquivo não encontrado no disco.", { status: 404 });
  }
}
