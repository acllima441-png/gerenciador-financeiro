import "server-only";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

export async function saveAttachments(
  files: File[],
  target: { revenueId?: string; expenseId?: string },
) {
  const validFiles = files.filter((f) => f instanceof File && f.size > 0);
  if (validFiles.length === 0) return;

  const subdir = target.revenueId ? "revenues" : "expenses";
  const entityId = target.revenueId ?? target.expenseId!;
  const dir = path.join(UPLOADS_DIR, subdir, entityId);
  await mkdir(dir, { recursive: true });

  for (const file of validFiles) {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const filePath = path.join(dir, safeName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    await prisma.attachment.create({
      data: {
        revenueId: target.revenueId,
        expenseId: target.expenseId,
        filename: file.name,
        path: path.join(subdir, entityId, safeName),
        mimetype: file.type || "application/octet-stream",
        size: file.size,
      },
    });
  }
}

export async function deleteAttachment(id: string) {
  const attachment = await prisma.attachment.findUnique({ where: { id } });
  if (!attachment) return;
  const filePath = path.join(UPLOADS_DIR, attachment.path);
  await unlink(filePath).catch(() => {});
  await prisma.attachment.delete({ where: { id } });
}

export function attachmentAbsolutePath(relativePath: string) {
  return path.join(UPLOADS_DIR, relativePath);
}
