"use client";

import type { Institution } from "@prisma/client";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { InstitutionForm } from "./institution-form";
import { deleteInstitution } from "@/actions/institutions";

export function InstitutionsTable({
  institutions,
}: {
  institutions: Institution[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <FormDialog
          title="Nova Instituição"
          trigger={
            <Button>
              <Plus /> Nova Instituição
            </Button>
          }
        >
          {(close) => <InstitutionForm onSuccess={close} />}
        </FormDialog>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>CNPJ</TableHead>
              <TableHead>Endereço</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead className="w-24 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {institutions.map((inst) => (
              <TableRow key={inst.id}>
                <TableCell className="font-medium">{inst.name}</TableCell>
                <TableCell>{inst.cnpj}</TableCell>
                <TableCell>{inst.address}</TableCell>
                <TableCell>{inst.responsavel}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <FormDialog
                      title="Editar Instituição"
                      trigger={
                        <Button variant="ghost" size="icon" className="size-8">
                          <Pencil className="size-4" />
                        </Button>
                      }
                    >
                      {(close) => (
                        <InstitutionForm institution={inst} onSuccess={close} />
                      )}
                    </FormDialog>
                    <ConfirmDeleteButton
                      action={() => deleteInstitution(inst.id)}
                      confirmMessage={`Excluir a instituição "${inst.name}"? Isso removerá também contas, categorias e centros de custo vinculados.`}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {institutions.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Nenhuma instituição cadastrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
