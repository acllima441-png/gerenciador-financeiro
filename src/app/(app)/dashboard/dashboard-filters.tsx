"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { BankAccount, Category, CostCenter, User } from "@prisma/client";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

const TODOS = "TODOS";

export function DashboardFilters({
  bankAccounts,
  categories,
  costCenters,
  users,
  month,
}: {
  bankAccounts: BankAccount[];
  categories: Category[];
  costCenters: CostCenter[];
  users: User[];
  month: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === TODOS) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  const hasFilters = ["contaId", "categoriaId", "centroCustoId", "situacao", "responsavelId"].some(
    (k) => searchParams.get(k),
  );

  const bankAccountItems: Record<string, string> = { [TODOS]: "Todas as contas" };
  for (const a of bankAccounts) bankAccountItems[a.id] = `${a.bank} - ${a.conta}`;

  const categoryItems: Record<string, string> = { [TODOS]: "Todas as categorias" };
  for (const c of categories) categoryItems[c.id] = c.name;

  const costCenterItems: Record<string, string> = { [TODOS]: "Todos os centros" };
  for (const c of costCenters) costCenterItems[c.id] = c.name;

  const userItems: Record<string, string> = { [TODOS]: "Todos os responsáveis" };
  for (const u of users) userItems[u.id] = u.name;

  const statusItems: Record<string, string> = {
    TODOS: "Todas as situações",
    RECEBIDO: "Recebido",
    PAGA: "Paga",
    PENDENTE: "Pendente",
    VENCIDA: "Vencida",
    CANCELADO: "Cancelado(a)",
  };

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Mês</label>
        <Input
          type="month"
          defaultValue={month}
          onChange={(e) => setParam("mes", e.target.value)}
          className="w-36"
        />
      </div>
      <Select
        items={bankAccountItems}
        value={searchParams.get("contaId") ?? TODOS}
        onValueChange={(v) => v && setParam("contaId", v)}
      >
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(bankAccountItems).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        items={categoryItems}
        value={searchParams.get("categoriaId") ?? TODOS}
        onValueChange={(v) => v && setParam("categoriaId", v)}
      >
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(categoryItems).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        items={costCenterItems}
        value={searchParams.get("centroCustoId") ?? TODOS}
        onValueChange={(v) => v && setParam("centroCustoId", v)}
      >
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(costCenterItems).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        items={statusItems}
        value={searchParams.get("situacao") ?? TODOS}
        onValueChange={(v) => v && setParam("situacao", v)}
      >
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(statusItems).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        items={userItems}
        value={searchParams.get("responsavelId") ?? TODOS}
        onValueChange={(v) => v && setParam("responsavelId", v)}
      >
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(userItems).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString());
            ["contaId", "categoriaId", "centroCustoId", "situacao", "responsavelId"].forEach(
              (k) => params.delete(k),
            );
            router.push(`${pathname}?${params.toString()}`);
          }}
        >
          <X className="size-4" /> Limpar filtros
        </Button>
      )}
    </div>
  );
}
