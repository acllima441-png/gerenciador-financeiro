"use client";

import { useActionState, useState } from "react";
import type { Category, CategoryType } from "@prisma/client";
import {
  createCategory,
  updateCategory,
  type CategoryFormState,
} from "@/actions/categories";
import { useCloseOnSuccess } from "@/lib/use-close-on-success";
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

export function CategoryForm({
  category,
  institutionId,
  categories,
  onSuccess,
}: {
  category?: Category;
  institutionId: string;
  categories: Category[];
  onSuccess: () => void;
}) {
  const action = category
    ? updateCategory.bind(null, category.id)
    : createCategory;

  const [state, formAction, pending] = useActionState<
    CategoryFormState,
    FormData
  >(action, undefined);

  const [type, setType] = useState<CategoryType>(category?.type ?? "RECEITA");

  useCloseOnSuccess(pending, !!state?.error, onSuccess);

  const parentOptions = categories.filter(
    (c) => c.type === type && c.id !== category?.id && !c.parentId,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="institutionId" value={institutionId} />
      <input type="hidden" name="type" value={type} />
      <div className="space-y-2">
        <Label>Tipo</Label>
        <Select
          items={{ RECEITA: "Receita", DESPESA: "Despesa" }}
          value={type}
          onValueChange={(v) => setType(v as CategoryType)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="RECEITA">Receita</SelectItem>
            <SelectItem value="DESPESA">Despesa</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={category?.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="parentId">Categoria pai (opcional, cria subcategoria)</Label>
        <select
          id="parentId"
          name="parentId"
          defaultValue={category?.parentId ?? ""}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none"
        >
          <option value="">Nenhuma (categoria principal)</option>
          {parentOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="icon">Ícone (nome lucide, opcional)</Label>
          <Input id="icon" name="icon" defaultValue={category?.icon ?? ""} placeholder="Tag" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="color">Cor</Label>
          <Input
            id="color"
            name="color"
            type="color"
            defaultValue={category?.color ?? "#3b82f6"}
            className="h-9 w-full p-1"
          />
        </div>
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
