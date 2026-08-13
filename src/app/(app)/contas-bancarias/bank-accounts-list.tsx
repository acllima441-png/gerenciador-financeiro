"use client";

import type { BankAccount } from "@prisma/client";
import { Plus, Pencil, ArrowLeftRight, Landmark, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/link-button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FormDialog } from "@/components/form-dialog";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { formatCurrency } from "@/lib/format";
import { BankAccountForm } from "./bank-account-form";
import { TransferForm } from "./transfer-form";
import { deleteBankAccount } from "@/actions/bank-accounts";

export function BankAccountsList({
  accounts,
  institutionId,
  canWrite,
}: {
  accounts: BankAccount[];
  institutionId: string;
  canWrite: boolean;
}) {
  return (
    <div className="space-y-4">
      {canWrite && (
        <div className="flex flex-wrap justify-end gap-2">
          <FormDialog
            title="Transferência entre Contas"
            trigger={
              <Button variant="outline">
                <ArrowLeftRight /> Transferir
              </Button>
            }
          >
            {(close) => <TransferForm accounts={accounts} onSuccess={close} />}
          </FormDialog>
          <FormDialog
            title="Nova Conta Bancária"
            trigger={
              <Button>
                <Plus /> Nova Conta
              </Button>
            }
          >
            {(close) => (
              <BankAccountForm institutionId={institutionId} onSuccess={close} />
            )}
          </FormDialog>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((acc) => (
          <Card key={acc.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                  <Landmark className="size-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{acc.bank}</p>
                  <p className="text-xs text-muted-foreground">
                    Ag {acc.agencia} · CC {acc.conta}
                  </p>
                </div>
              </div>
              {canWrite && (
                <div className="flex gap-1">
                  <FormDialog
                    title="Editar Conta Bancária"
                    trigger={
                      <Button variant="ghost" size="icon" className="size-8">
                        <Pencil className="size-4" />
                      </Button>
                    }
                  >
                    {(close) => (
                      <BankAccountForm
                        account={acc}
                        institutionId={institutionId}
                        onSuccess={close}
                      />
                    )}
                  </FormDialog>
                  <ConfirmDeleteButton
                    action={() => deleteBankAccount(acc.id)}
                    confirmMessage={`Excluir a conta "${acc.bank} - ${acc.conta}"?`}
                  />
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Saldo atual</p>
                <p
                  className={`text-2xl font-semibold ${acc.saldoAtual < 0 ? "text-destructive" : ""}`}
                >
                  {formatCurrency(acc.saldoAtual)}
                </p>
              </div>
              {acc.pix && (
                <p className="text-xs text-muted-foreground">PIX: {acc.pix}</p>
              )}
              <LinkButton
                variant="outline"
                size="sm"
                className="w-full"
                href={`/contas-bancarias/${acc.id}`}
              >
                <ScrollText className="size-4" /> Ver extrato
              </LinkButton>
            </CardContent>
          </Card>
        ))}
        {accounts.length === 0 && (
          <p className="text-muted-foreground">Nenhuma conta bancária cadastrada.</p>
        )}
      </div>
    </div>
  );
}
