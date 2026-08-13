"use client";

import type {
  Expense,
  BankAccount,
  Category,
  CostCenter,
  Attachment,
} from "@prisma/client";
import { Plus, Pencil } from "lucide-react";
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
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { ExpenseForm } from "./expense-form";
import { deleteExpense } from "@/actions/expenses";
import { formatCurrency, formatDate } from "@/lib/format";

type ExpenseRow = Expense & {
  attachments: Attachment[];
  category: Category;
  costCenter: CostCenter;
  bankAccount: BankAccount;
};

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  PAGA: "default",
  PENDENTE: "secondary",
  VENCIDA: "destructive",
  CANCELADA: "destructive",
};

const STATUS_LABEL: Record<string, string> = {
  PAGA: "Paga",
  PENDENTE: "Pendente",
  VENCIDA: "Vencida",
  CANCELADA: "Cancelada",
};

export function ExpensesTable({
  expenses,
  institutionId,
  bankAccounts,
  categories,
  costCenters,
  canWrite,
}: {
  expenses: ExpenseRow[];
  institutionId: string;
  bankAccounts: BankAccount[];
  categories: Category[];
  costCenters: CostCenter[];
  canWrite: boolean;
}) {
  return (
    <div className="space-y-4">
      {canWrite && (
        <div className="flex justify-end">
          <FormDialog
            title="Nova Despesa"
            trigger={
              <Button>
                <Plus /> Nova Despesa
              </Button>
            }
          >
            {(close) => (
              <ExpenseForm
                institutionId={institutionId}
                bankAccounts={bankAccounts}
                categories={categories}
                costCenters={costCenters}
                onSuccess={close}
              />
            )}
          </FormDialog>
        </div>
      )}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vencimento</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Conta</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              {canWrite && <TableHead className="w-24 text-right">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((exp) => (
              <TableRow key={exp.id}>
                <TableCell>{formatDate(exp.dataVencimento)}</TableCell>
                <TableCell className="font-medium">
                  {exp.fornecedor}
                  <p className="text-xs text-muted-foreground">{exp.description}</p>
                </TableCell>
                <TableCell>{exp.category.name}</TableCell>
                <TableCell>{exp.bankAccount.bank}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[exp.situacao]}>
                    {STATUS_LABEL[exp.situacao]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right text-destructive font-medium">
                  {formatCurrency(exp.valor)}
                </TableCell>
                {canWrite && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <FormDialog
                        title="Editar Despesa"
                        trigger={
                          <Button variant="ghost" size="icon" className="size-8">
                            <Pencil className="size-4" />
                          </Button>
                        }
                      >
                        {(close) => (
                          <ExpenseForm
                            expense={exp}
                            institutionId={institutionId}
                            bankAccounts={bankAccounts}
                            categories={categories}
                            costCenters={costCenters}
                            onSuccess={close}
                          />
                        )}
                      </FormDialog>
                      <ConfirmDeleteButton
                        action={() => deleteExpense(exp.id)}
                        confirmMessage={`Excluir a despesa "${exp.description}"?`}
                      />
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {expenses.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  Nenhuma despesa encontrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
