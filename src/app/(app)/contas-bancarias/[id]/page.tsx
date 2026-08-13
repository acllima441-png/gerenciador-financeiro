import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { allowedInstitutionIds } from "@/lib/permissions";
import { formatCurrency, formatDate } from "@/lib/format";
import { LinkButton } from "@/components/link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Movement = {
  date: Date;
  description: string;
  type: "entrada" | "saida";
  valor: number;
};

export default async function BankAccountStatementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await verifySession();

  const account = await prisma.bankAccount.findUnique({
    where: { id },
    include: { institution: true },
  });
  if (!account) notFound();

  const allowed = allowedInstitutionIds(session);
  if (allowed && !allowed.includes(account.institutionId)) {
    redirect("/contas-bancarias");
  }

  const [revenues, expenses, transfersOut, transfersIn] = await Promise.all([
    prisma.revenue.findMany({ where: { bankAccountId: id } }),
    prisma.expense.findMany({ where: { bankAccountId: id } }),
    prisma.bankTransfer.findMany({
      where: { fromAccountId: id },
      include: { toAccount: true },
    }),
    prisma.bankTransfer.findMany({
      where: { toAccountId: id },
      include: { fromAccount: true },
    }),
  ]);

  const movements: Movement[] = [
    ...revenues.map((r) => ({
      date: r.date,
      description: `Receita: ${r.description}`,
      type: "entrada" as const,
      valor: r.valor,
    })),
    ...expenses.map((e) => ({
      date: e.date,
      description: `Despesa: ${e.description}`,
      type: "saida" as const,
      valor: e.valor,
    })),
    ...transfersOut.map((t) => ({
      date: t.date,
      description: `Transferência para ${t.toAccount.bank} - ${t.toAccount.conta}`,
      type: "saida" as const,
      valor: t.valor,
    })),
    ...transfersIn.map((t) => ({
      date: t.date,
      description: `Transferência de ${t.fromAccount.bank} - ${t.fromAccount.conta}`,
      type: "entrada" as const,
      valor: t.valor,
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

  let running = account.saldoInicial;
  const rows = movements.map((m) => {
    running += m.type === "entrada" ? m.valor : -m.valor;
    return { ...m, running };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <LinkButton variant="ghost" size="icon" href="/contas-bancarias">
          <ArrowLeft className="size-4" />
        </LinkButton>
        <div>
          <h1 className="text-2xl font-semibold">
            {account.bank} - Ag {account.agencia} / CC {account.conta}
          </h1>
          <p className="text-muted-foreground">{account.institution.name}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Saldo Inicial</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold">
            {formatCurrency(account.saldoInicial)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Saldo Atual</CardTitle>
          </CardHeader>
          <CardContent
            className={`text-xl font-semibold ${account.saldoAtual < 0 ? "text-destructive" : ""}`}
          >
            {formatCurrency(account.saldoAtual)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Movimentações</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold">{rows.length}</CardContent>
        </Card>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="text-right">Saldo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow key={i}>
                <TableCell>{formatDate(row.date)}</TableCell>
                <TableCell>{row.description}</TableCell>
                <TableCell>
                  <Badge variant={row.type === "entrada" ? "default" : "secondary"}>
                    {row.type === "entrada" ? "Entrada" : "Saída"}
                  </Badge>
                </TableCell>
                <TableCell
                  className={`text-right ${row.type === "entrada" ? "text-emerald-600" : "text-destructive"}`}
                >
                  {row.type === "entrada" ? "+" : "-"}
                  {formatCurrency(row.valor)}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(row.running)}
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Nenhuma movimentação registrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
