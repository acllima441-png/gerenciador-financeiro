"use client";

import type { Expense, BankAccount, Category, CostCenter } from "@prisma/client";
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
import { SettleExpenseForm } from "./settle-expense-form";
import { formatCurrency, formatDate, daysUntil } from "@/lib/format";

type ExpenseRow = Expense & {
  category: Category;
  costCenter: CostCenter;
  bankAccount: BankAccount;
};

export function ContasPagarTable({
  expenses,
  canSettle,
}: {
  expenses: ExpenseRow[];
  canSettle: boolean;
}) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Vencimento</TableHead>
            <TableHead>Dias</TableHead>
            <TableHead>Fornecedor</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Saldo em aberto</TableHead>
            {canSettle && <TableHead className="w-32 text-right">Ações</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {expenses.map((exp) => {
            const remaining = exp.valor - exp.valorPago;
            const days = daysUntil(exp.dataVencimento);
            return (
              <TableRow key={exp.id}>
                <TableCell>{formatDate(exp.dataVencimento)}</TableCell>
                <TableCell>
                  {days < 0 ? (
                    <span className="text-destructive">{Math.abs(days)}d atraso</span>
                  ) : days === 0 ? (
                    <span className="text-amber-600">Vence hoje</span>
                  ) : (
                    <span>{days}d</span>
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  {exp.fornecedor}
                  <p className="text-xs text-muted-foreground">{exp.description}</p>
                </TableCell>
                <TableCell>{exp.category.name}</TableCell>
                <TableCell>
                  <Badge variant={exp.situacao === "VENCIDA" ? "destructive" : "secondary"}>
                    {exp.situacao === "VENCIDA" ? "Vencida" : "Pendente"}
                    {exp.valorPago > 0 ? " · Parcial" : ""}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(remaining)}
                </TableCell>
                {canSettle && (
                  <TableCell className="text-right">
                    <FormDialog
                      title={`Baixa de Pagamento — ${exp.fornecedor}`}
                      trigger={
                        <Button variant="outline" size="sm">
                          <CircleDollarSign className="size-4" /> Baixa
                        </Button>
                      }
                    >
                      {(close) => (
                        <SettleExpenseForm
                          expenseId={exp.id}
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
          {expenses.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                Nenhuma conta a pagar em aberto.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
