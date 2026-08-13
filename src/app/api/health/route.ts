import { prisma } from "@/lib/prisma";

// Temporary diagnostics endpoint: reports which env vars exist (booleans
// only, never values) and whether the database is reachable.
export async function GET() {
  const env = {
    DATABASE_URL: !!process.env.DATABASE_URL,
    AUTH_SECRET: !!process.env.AUTH_SECRET,
    NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  };

  let db: string;
  try {
    await prisma.$queryRaw`SELECT 1`;
    db = "ok";
  } catch (error) {
    db = error instanceof Error ? error.message.slice(0, 400) : "unknown error";
  }

  return Response.json({ env, db });
}
