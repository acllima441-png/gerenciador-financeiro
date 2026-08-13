"use client";

import type {
  Revenue,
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
import { RevenueForm } from "./revenue-form";
import { deleteRevenue } from "@/actions/revenues";
import { formatCurrency, formatDate } from "@/lib/format";

type RevenueRow = Revenue & {
  attachments: Attachment[];
  category: Category;
  costCenter: CostCenter;
  bankAccount: BankAccount;
};

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  RECEBIDO: "default",
  PENDENTE: "secondary",
  CANCELADO: "destructive",
};

const STATUS_LABEL: Record<string, string> = {
  RECEBIDO: "Recebido",
  PENDENTE: "Pendente",
  CANCELADO: "Cancelado",
};

export function RevenuesTable({
  revenues,
  institutionId,
  bankAccounts,
  categories,
  costCenters,
  canWrite,
}: {
  revenues: RevenueRow[];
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
            title="Nova Receita"
            trigger={
              <Button>
                <Plus /> Nova Receita
              </Button>
            }
          >
            {(close) => (
              <RevenueForm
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
              <TableHead>Data</TableHead>
              <TableHead>Origem</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Conta</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              {canWrite && <TableHead className="w-24 text-right">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {revenues.map((rev) => (
              <TableRow key={rev.id}>
                <TableCell>{formatDate(rev.date)}</TableCell>
                <TableCell className="font-medium">
                  {rev.origem}
                  <p className="text-xs text-muted-foreground">{rev.description}</p>
                </TableCell>
                <TableCell>{rev.category.name}</TableCell>
                <TableCell>{rev.bankAccount.bank}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[rev.situacao]}>
                    {STATUS_LABEL[rev.situacao]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right text-emerald-600 font-medium">
                  {formatCurrency(rev.valor)}
                </TableCell>
                {canWrite && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <FormDialog
                        title="Editar Receita"
                        trigger={
                          <Button variant="ghost" size="icon" className="size-8">
                            <Pencil className="size-4" />
                          </Button>
                        }
                      >
                        {(close) => (
                          <RevenueForm
                            revenue={rev}
                            institutionId={institutionId}
                            bankAccounts={bankAccounts}
                            categories={categories}
                            costCenters={costCenters}
                            onSuccess={close}
                          />
                        )}
                      </FormDialog>
                      <ConfirmDeleteButton
                        action={() => deleteRevenue(rev.id)}
                        confirmMessage={`Excluir a receita "${rev.description}"?`}
                      />
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {revenues.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  Nenhuma receita encontrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
