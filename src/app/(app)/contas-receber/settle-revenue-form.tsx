"use client";

import { useActionState } from "react";
import { settleRevenue, type SettleFormState } from "@/actions/settlements";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
import { toDateInputValue, formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SettleRevenueForm({
  revenueId,
  remaining,
  onSuccess,
}: {
  revenueId: string;
  remaining: number;
  onSuccess: () => void;
}) {
  const action = settleRevenue.bind(null, revenueId);
  const [state, formAction, pending] = useActionState<SettleFormState, FormData>(
    action,
    undefined,
  );

  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Saldo em aberto: <span className="font-medium">{formatCurrency(remaining)}</span>
      </p>
      <div className="space-y-2">
        <Label htmlFor="valor">Valor recebido</Label>
        <Input
          id="valor"
          name="valor"
          type="number"
          step="0.01"
          max={remaining}
          defaultValue={remaining}
          required
        />
        <p className="text-xs text-muted-foreground">
          Informe o valor total para baixa completa, ou um valor menor para recebimento parcial.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="data">Data do recebimento</Label>
        <Input
          id="data"
          name="data"
          type="date"
          defaultValue={toDateInputValue(new Date())}
          required
        />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Registrando..." : "Registrar Recebimento"}
      </Button>
    </form>
  );
}
