"use client";

import type { CostCenter } from "@prisma/client";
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
import { CostCenterForm } from "./cost-center-form";
import { deleteCostCenter } from "@/actions/cost-centers";

export function CostCentersTable({
  costCenters,
  institutionId,
  canWrite,
}: {
  costCenters: CostCenter[];
  institutionId: string;
  canWrite: boolean;
}) {
  return (
    <div className="space-y-4">
      {canWrite && (
        <div className="flex justify-end">
          <FormDialog
            title="Novo Centro de Custo"
            trigger={
              <Button>
                <Plus /> Novo Centro de Custo
              </Button>
            }
          >
            {(close) => (
              <CostCenterForm institutionId={institutionId} onSuccess={close} />
            )}
          </FormDialog>
        </div>
      )}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              {canWrite && <TableHead className="w-24 text-right">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {costCenters.map((cc) => (
              <TableRow key={cc.id}>
                <TableCell className="font-medium">{cc.name}</TableCell>
                {canWrite && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <FormDialog
                        title="Editar Centro de Custo"
                        trigger={
                          <Button variant="ghost" size="icon" className="size-8">
                            <Pencil className="size-4" />
                          </Button>
                        }
                      >
                        {(close) => (
                          <CostCenterForm
                            costCenter={cc}
                            institutionId={institutionId}
                            onSuccess={close}
                          />
                        )}
                      </FormDialog>
                      <ConfirmDeleteButton
                        action={() => deleteCostCenter(cc.id)}
                        confirmMessage={`Excluir o centro de custo "${cc.name}"?`}
                      />
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {costCenters.length === 0 && (
              <TableRow>
                <TableCell colSpan={2} className="text-center text-muted-foreground">
                  Nenhum centro de custo cadastrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
