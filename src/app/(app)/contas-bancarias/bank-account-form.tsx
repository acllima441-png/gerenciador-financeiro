"use client";

import { useActionState } from "react";
import type { BankAccount } from "@prisma/client";
import {
  createBankAccount,
  updateBankAccount,
  type BankAccountFormState,
} from "@/actions/bank-accounts";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function BankAccountForm({
  account,
  institutionId,
  onSuccess,
}: {
  account?: BankAccount;
  institutionId: string;
  onSuccess: () => void;
}) {
  const action = account
    ? updateBankAccount.bind(null, account.id)
    : createBankAccount;

  const [state, formAction, pending] = useActionState<
    BankAccountFormState,
    FormData
  >(action, undefined);

  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="institutionId" value={institutionId} />
      <div className="space-y-2">
        <Label htmlFor="bank">Banco</Label>
        <Input id="bank" name="bank" defaultValue={account?.bank} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="agencia">Agência</Label>
          <Input id="agencia" name="agencia" defaultValue={account?.agencia} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="conta">Conta</Label>
          <Input id="conta" name="conta" defaultValue={account?.conta} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="pix">PIX</Label>
        <Input id="pix" name="pix" defaultValue={account?.pix ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="saldoInicial">Saldo Inicial</Label>
        <Input
          id="saldoInicial"
          name="saldoInicial"
          type="number"
          step="0.01"
          defaultValue={account?.saldoInicial ?? 0}
          required
        />
      </div>
      {state?.error && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Salvar"}
      </Button>
    </form>
  );
}
