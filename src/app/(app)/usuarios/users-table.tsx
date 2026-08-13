"use client";

import type { User, Institution } from "@prisma/client";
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
import { UserForm } from "./user-form";
import { deleteUser } from "@/actions/users";
import { ROLE_LABELS } from "@/lib/permissions";

type UserRow = User & { institution: Institution | null };

export function UsersTable({
  users,
  institutions,
  currentUserId,
}: {
  users: UserRow[];
  institutions: Institution[];
  currentUserId: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <FormDialog
          title="Novo Usuário"
          trigger={
            <Button>
              <Plus /> Novo Usuário
            </Button>
          }
        >
          {(close) => <UserForm institutions={institutions} onSuccess={close} />}
        </FormDialog>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Instituição</TableHead>
              <TableHead className="w-24 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{ROLE_LABELS[u.role]}</Badge>
                </TableCell>
                <TableCell>{u.institution?.name ?? "Todas"}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <FormDialog
                      title="Editar Usuário"
                      trigger={
                        <Button variant="ghost" size="icon" className="size-8">
                          <Pencil className="size-4" />
                        </Button>
                      }
                    >
                      {(close) => (
                        <UserForm user={u} institutions={institutions} onSuccess={close} />
                      )}
                    </FormDialog>
                    {u.id !== currentUserId && (
                      <ConfirmDeleteButton
                        action={() => deleteUser(u.id)}
                        confirmMessage={`Excluir o usuário "${u.name}"?`}
                      />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
