"use client";

import { useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_ITEMS = {
  TODOS: "Todas as situações",
  PAGA: "Paga",
  PENDENTE: "Pendente",
  VENCIDA: "Vencida",
  CANCELADA: "Cancelada",
};

export function ExpenseFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "TODOS") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function setParamDebounced(key: string, value: string) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setParam(key, value), 350);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Input
        placeholder="Buscar por fornecedor, descrição, documento..."
        defaultValue={searchParams.get("q") ?? ""}
        className="w-64"
        onChange={(e) => setParamDebounced("q", e.target.value)}
      />
      <Select
        items={STATUS_ITEMS}
        value={searchParams.get("situacao") ?? "TODOS"}
        onValueChange={(v) => v && setParam("situacao", v)}
      >
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(STATUS_ITEMS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
