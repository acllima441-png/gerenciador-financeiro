"use client";

import { useActionState, useState } from "react";
import type { User, Role, Institution } from "@prisma/client";
import { createUser, updateUser, type UserFormState } from "@/actions/users";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
import { ROLE_LABELS } from "@/lib/permissions";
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

export function UserForm({
  user,
  institutions,
  onSuccess,
}: {
  user?: User;
  institutions: Institution[];
  onSuccess: () => void;
}) {
  const action = user ? updateUser.bind(null, user.id) : createUser;
  const [state, formAction, pending] = useActionState<UserFormState, FormData>(
    action,
    undefined,
  );
  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  const [role, setRole] = useState<Role>(user?.role ?? "CONSULTA");

  const roleItems = Object.fromEntries(
    Object.entries(ROLE_LABELS) as [Role, string][],
  );
  const institutionItems = Object.fromEntries(institutions.map((i) => [i.id, i.name]));

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={user?.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" defaultValue={user?.email} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">
          Senha {user && <span className="text-xs text-muted-foreground">(deixe em branco para manter)</span>}
        </Label>
        <Input id="password" name="password" type="password" minLength={6} required={!user} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Perfil</Label>
        <Select items={roleItems} name="role" value={role} onValueChange={(v) => v && setRole(v as Role)}>
          <SelectTrigger className="w-full" id="role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(ROLE_LABELS) as [Role, string][]).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {role !== "ADMIN" && (
        <div className="space-y-2">
          <Label htmlFor="institutionId">Instituição</Label>
          <Select
            items={institutionItems}
            name="institutionId"
            defaultValue={user?.institutionId ?? undefined}
            required
          >
            <SelectTrigger className="w-full" id="institutionId">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {institutions.map((inst) => (
                <SelectItem key={inst.id} value={inst.id}>
                  {inst.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Salvar"}
      </Button>
    </form>
  );
}
