"use client";

import { useActionState } from "react";
import type {
  Expense,
  BankAccount,
  Category,
  CostCenter,
  Attachment,
} from "@prisma/client";
import { createExpense, updateExpense, type ExpenseFormState } from "@/actions/expenses";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { toDateInputValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Paperclip } from "lucide-react";

type ExpenseWithAttachments = Expense & { attachments: Attachment[] };

export function ExpenseForm({
  expense,
  institutionId,
  bankAccounts,
  categories,
  costCenters,
  onSuccess,
}: {
  expense?: ExpenseWithAttachments;
  institutionId: string;
  bankAccounts: BankAccount[];
  categories: Category[];
  costCenters: CostCenter[];
  onSuccess: () => void;
}) {
  const action = expense
    ? updateExpense.bind(null, expense.id)
    : createExpense;

  const [state, formAction, pending] = useActionState<
    ExpenseFormState,
    FormData
  >(action, undefined);

  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  const bankAccountItems = Object.fromEntries(
    bankAccounts.map((a) => [a.id, `${a.bank} - ${a.conta}`]),
  );
  const categoryItems = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const costCenterItems = Object.fromEntries(costCenters.map((c) => [c.id, c.name]));
  const paymentItems = Object.fromEntries(PAYMENT_METHODS.map((m) => [m, m]));
  const statusItems = {
    PAGA: "Paga",
    PENDENTE: "Pendente",
    VENCIDA: "Vencida",
    CANCELADA: "Cancelada",
  };

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="institutionId" value={institutionId} />
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">Data</Label>
          <Input
            id="date"
            name="date"
            type="date"
            defaultValue={
              expense ? toDateInputValue(expense.date) : toDateInputValue(new Date())
            }
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fornecedor">Fornecedor</Label>
          <Input
            id="fornecedor"
            name="fornecedor"
            defaultValue={expense?.fornecedor}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="categoryId">Categoria</Label>
          <Select
            items={categoryItems}
            name="categoryId"
            defaultValue={expense?.categoryId}
            required
          >
            <SelectTrigger className="w-full" id="categoryId">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="costCenterId">Centro de Custo</Label>
          <Select
            items={costCenterItems}
            name="costCenterId"
            defaultValue={expense?.costCenterId}
            required
          >
            <SelectTrigger className="w-full" id="costCenterId">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {costCenters.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="bankAccountId">Conta Bancária</Label>
          <Select
            items={bankAccountItems}
            name="bankAccountId"
            defaultValue={expense?.bankAccountId}
            required
          >
            <SelectTrigger className="w-full" id="bankAccountId">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {bankAccounts.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.bank} - {a.conta}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Input
          id="description"
          name="description"
          defaultValue={expense?.description}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="documentoFiscal">Documento Fiscal</Label>
          <Input
            id="documentoFiscal"
            name="documentoFiscal"
            defaultValue={expense?.documentoFiscal ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="numero">Número</Label>
          <Input id="numero" name="numero" defaultValue={expense?.numero ?? ""} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="valor">Valor</Label>
          <Input
            id="valor"
            name="valor"
            type="number"
            step="0.01"
            defaultValue={expense?.valor}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="formaPagamento">Forma de Pagamento</Label>
          <Select
            items={paymentItems}
            name="formaPagamento"
            defaultValue={expense?.formaPagamento}
            required
          >
            <SelectTrigger className="w-full" id="formaPagamento">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_METHODS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="dataVencimento">Data de Vencimento</Label>
          <Input
            id="dataVencimento"
            name="dataVencimento"
            type="date"
            defaultValue={
              expense
                ? toDateInputValue(expense.dataVencimento)
                : toDateInputValue(new Date())
            }
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dataPagamento">Data de Pagamento</Label>
          <Input
            id="dataPagamento"
            name="dataPagamento"
            type="date"
            defaultValue={
              expense?.dataPagamento ? toDateInputValue(expense.dataPagamento) : ""
            }
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="situacao">Situação</Label>
        <Select
          items={statusItems}
          name="situacao"
          defaultValue={expense?.situacao ?? "PENDENTE"}
        >
          <SelectTrigger className="w-full" id="situacao">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PAGA">Paga</SelectItem>
            <SelectItem value="PENDENTE">Pendente</SelectItem>
            <SelectItem value="VENCIDA">Vencida</SelectItem>
            <SelectItem value="CANCELADA">Cancelada</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="files">Anexar Nota Fiscal (PDF, imagem)</Label>
        <Input id="files" name="files" type="file" multiple accept=".pdf,image/*" />
        {expense && expense.attachments.length > 0 && (
          <ul className="space-y-1 text-sm text-muted-foreground">
            {expense.attachments.map((att) => (
              <li key={att.id} className="flex items-center gap-1">
                <Paperclip className="size-3" />
                <a
                  href={`/api/attachments/${att.id}`}
                  target="_blank"
                  className="underline"
                >
                  {att.filename}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="observacoes">Observações</Label>
        <Textarea id="observacoes" name="observacoes" defaultValue={expense?.observacoes ?? ""} />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Salvar"}
      </Button>
    </form>
  );
}
