"use client";

import { useActionState } from "react";
import type {
  Revenue,
  BankAccount,
  Category,
  CostCenter,
  Attachment,
} from "@prisma/client";
import { createRevenue, updateRevenue, type RevenueFormState } from "@/actions/revenues";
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

type RevenueWithAttachments = Revenue & { attachments: Attachment[] };

export function RevenueForm({
  revenue,
  institutionId,
  bankAccounts,
  categories,
  costCenters,
  onSuccess,
}: {
  revenue?: RevenueWithAttachments;
  institutionId: string;
  bankAccounts: BankAccount[];
  categories: Category[];
  costCenters: CostCenter[];
  onSuccess: () => void;
}) {
  const action = revenue
    ? updateRevenue.bind(null, revenue.id)
    : createRevenue;

  const [state, formAction, pending] = useActionState<
    RevenueFormState,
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
    RECEBIDO: "Recebido",
    PENDENTE: "Pendente",
    CANCELADO: "Cancelado",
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
              revenue ? toDateInputValue(revenue.date) : toDateInputValue(new Date())
            }
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bankAccountId">Conta Bancária</Label>
          <Select
            items={bankAccountItems}
            name="bankAccountId"
            defaultValue={revenue?.bankAccountId}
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
        <Label htmlFor="origem">Origem da Receita</Label>
        <Input id="origem" name="origem" defaultValue={revenue?.origem} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="categoryId">Categoria</Label>
          <Select
            items={categoryItems}
            name="categoryId"
            defaultValue={revenue?.categoryId}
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
            defaultValue={revenue?.costCenterId}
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
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Input
          id="description"
          name="description"
          defaultValue={revenue?.description}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="documento">Documento</Label>
          <Input id="documento" name="documento" defaultValue={revenue?.documento ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="numero">Número</Label>
          <Input id="numero" name="numero" defaultValue={revenue?.numero ?? ""} />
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
            defaultValue={revenue?.valor}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="formaRecebimento">Forma de Recebimento</Label>
          <Select
            items={paymentItems}
            name="formaRecebimento"
            defaultValue={revenue?.formaRecebimento}
            required
          >
            <SelectTrigger className="w-full" id="formaRecebimento">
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

      <div className="space-y-2">
        <Label htmlFor="situacao">Situação</Label>
        <Select
          items={statusItems}
          name="situacao"
          defaultValue={revenue?.situacao ?? "PENDENTE"}
        >
          <SelectTrigger className="w-full" id="situacao">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="RECEBIDO">Recebido</SelectItem>
            <SelectItem value="PENDENTE">Pendente</SelectItem>
            <SelectItem value="CANCELADO">Cancelado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="files">Anexar arquivos (PDF, imagem)</Label>
        <Input id="files" name="files" type="file" multiple accept=".pdf,image/*" />
        {revenue && revenue.attachments.length > 0 && (
          <ul className="space-y-1 text-sm text-muted-foreground">
            {revenue.attachments.map((att) => (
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
        <Textarea id="observacoes" name="observacoes" defaultValue={revenue?.observacoes ?? ""} />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Salvar"}
      </Button>
    </form>
  );
}
