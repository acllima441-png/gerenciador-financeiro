"use client";

import type { Revenue, BankAccount, Category, CostCenter } from "@prisma/client";
import { CircleDollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FormDialog } from "@/components/form-dialog";
import { SettleRevenueForm } from "./settle-revenue-form";
import { formatCurrency, formatDate, daysUntil } from "@/lib/format";

type RevenueRow = Revenue & {
  category: Category;
  costCenter: CostCenter;
  bankAccount: BankAccount;
};

export function ContasReceberTable({
  revenues,
  canSettle,
}: {
  revenues: RevenueRow[];
  canSettle: boolean;
}) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data Prevista</TableHead>
            <TableHead>Situação</TableHead>
            <TableHead>Cliente / Origem</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead className="text-right">Saldo em aberto</TableHead>
            {canSettle && <TableHead className="w-32 text-right">Ações</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {revenues.map((rev) => {
            const remaining = rev.valor - rev.valorRecebido;
            const days = daysUntil(rev.date);
            const atrasada = days < 0;
            return (
              <TableRow key={rev.id}>
                <TableCell>{formatDate(rev.date)}</TableCell>
                <TableCell>
                  <Badge variant={atrasada ? "destructive" : "secondary"}>
                    {atrasada ? "Atrasada" : "Pendente"}
                    {rev.valorRecebido > 0 ? " · Parcial" : ""}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">
                  {rev.origem}
                  <p className="text-xs text-muted-foreground">{rev.description}</p>
                </TableCell>
                <TableCell>{rev.category.name}</TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(remaining)}
                </TableCell>
                {canSettle && (
                  <TableCell className="text-right">
                    <FormDialog
                      title={`Registrar Recebimento — ${rev.origem}`}
                      trigger={
                        <Button variant="outline" size="sm">
                          <CircleDollarSign className="size-4" /> Receber
                        </Button>
                      }
                    >
                      {(close) => (
                        <SettleRevenueForm
                          revenueId={rev.id}
                          remaining={remaining}
                          onSuccess={close}
                        />
                      )}
                    </FormDialog>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
          {revenues.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                Nenhuma conta a receber em aberto.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
