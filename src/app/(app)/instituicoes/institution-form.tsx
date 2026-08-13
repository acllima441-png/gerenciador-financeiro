"use client";

import { useActionState } from "react";
import type { Institution } from "@prisma/client";
import {
  createInstitution,
  updateInstitution,
  type InstitutionFormState,
} from "@/actions/institutions";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function InstitutionForm({
  institution,
  onSuccess,
}: {
  institution?: Institution;
  onSuccess: () => void;
}) {
  const action = institution
    ? updateInstitution.bind(null, institution.id)
    : createInstitution;

  const [state, formAction, pending] = useActionState<
    InstitutionFormState,
    FormData
  >(action, undefined);

  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome</Label>
        <Input
          id="name"
          name="name"
          defaultValue={institution?.name}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cnpj">CNPJ</Label>
        <Input
          id="cnpj"
          name="cnpj"
          defaultValue={institution?.cnpj}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Endereço</Label>
        <Input
          id="address"
          name="address"
          defaultValue={institution?.address}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="responsavel">Responsável</Label>
        <Input
          id="responsavel"
          name="responsavel"
          defaultValue={institution?.responsavel}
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
