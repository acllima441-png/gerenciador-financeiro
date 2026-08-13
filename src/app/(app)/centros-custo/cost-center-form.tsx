"use client";

import { useActionState } from "react";
import type { CostCenter } from "@prisma/client";
import {
  createCostCenter,
  updateCostCenter,
  type CostCenterFormState,
} from "@/actions/cost-centers";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CostCenterForm({
  costCenter,
  institutionId,
  onSuccess,
}: {
  costCenter?: CostCenter;
  institutionId: string;
  onSuccess: () => void;
}) {
  const action = costCenter
    ? updateCostCenter.bind(null, costCenter.id)
    : createCostCenter;

  const [state, formAction, pending] = useActionState<
    CostCenterFormState,
    FormData
  >(action, undefined);

  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="institutionId" value={institutionId} />
      <div className="space-y-2">
        <Label htmlFor="name">Nome</Label>
        <Input
          id="name"
          name="name"
          defaultValue={costCenter?.name}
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
