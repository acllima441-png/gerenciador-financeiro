"use client";

import { useActionState } from "react";
import type { BankAccount } from "@prisma/client";
import { createTransfer, type TransferFormState } from "@/actions/bank-accounts";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TransferForm({
  accounts,
  onSuccess,
}: {
  accounts: BankAccount[];
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    TransferFormState,
    FormData
  >(createTransfer, undefined);

  const accountItems = Object.fromEntries(
    accounts.map((acc) => [acc.id, `${acc.bank} - ${acc.conta}`]),
  );

  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fromAccountId">Conta de origem</Label>
        <Select items={accountItems} name="fromAccountId" required>
          <SelectTrigger className="w-full" id="fromAccountId">
            <SelectValue placeholder="Selecione a conta de origem" />
          </SelectTrigger>
          <SelectContent>
            {accounts.map((acc) => (
              <SelectItem key={acc.id} value={acc.id}>
                {acc.bank} - {acc.conta}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="toAccountId">Conta de destino</Label>
        <Select items={accountItems} name="toAccountId" required>
          <SelectTrigger className="w-full" id="toAccountId">
            <SelectValue placeholder="Selecione a conta de destino" />
          </SelectTrigger>
          <SelectContent>
            {accounts.map((acc) => (
              <SelectItem key={acc.id} value={acc.id}>
                {acc.bank} - {acc.conta}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="valor">Valor</Label>
          <Input id="valor" name="valor" type="number" step="0.01" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Data</Label>
          <Input
            id="date"
            name="date"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            required
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Descrição (opcional)</Label>
        <Input id="description" name="description" />
      </div>
      {state?.error && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Transferindo..." : "Transferir"}
      </Button>
    </form>
  );
}
