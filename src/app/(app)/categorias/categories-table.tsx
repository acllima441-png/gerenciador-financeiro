"use client";

import type { Category } from "@prisma/client";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormDialog } from "@/components/form-dialog";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { CategoryForm } from "./category-form";
import { deleteCategory } from "@/actions/categories";

function CategoryList({
  categories,
  all,
  institutionId,
  canWrite,
}: {
  categories: Category[];
  all: Category[];
  institutionId: string;
  canWrite: boolean;
}) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Subcategoria de</TableHead>
            <TableHead>Cor</TableHead>
            {canWrite && <TableHead className="w-24 text-right">Ações</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((cat) => {
            const parent = all.find((c) => c.id === cat.parentId);
            return (
              <TableRow key={cat.id}>
                <TableCell className="font-medium">{cat.name}</TableCell>
                <TableCell>
                  {parent ? (
                    <Badge variant="secondary">{parent.name}</Badge>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <span
                    className="inline-block size-4 rounded-full border"
                    style={{ backgroundColor: cat.color ?? undefined }}
                  />
                </TableCell>
                {canWrite && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <FormDialog
                        title="Editar Categoria"
                        trigger={
                          <Button variant="ghost" size="icon" className="size-8">
                            <Pencil className="size-4" />
                          </Button>
                        }
                      >
                        {(close) => (
                          <CategoryForm
                            category={cat}
                            institutionId={institutionId}
                            categories={all}
                            onSuccess={close}
                          />
                        )}
                      </FormDialog>
                      <ConfirmDeleteButton
                        action={() => deleteCategory(cat.id)}
                        confirmMessage={`Excluir a categoria "${cat.name}"?`}
                      />
                    </div>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
          {categories.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                Nenhuma categoria cadastrada.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function CategoriesTable({
  categories,
  institutionId,
  canWrite,
}: {
  categories: Category[];
  institutionId: string;
  canWrite: boolean;
}) {
  const receitas = categories.filter((c) => c.type === "RECEITA");
  const despesas = categories.filter((c) => c.type === "DESPESA");

  return (
    <Tabs defaultValue="RECEITA">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <TabsList>
          <TabsTrigger value="RECEITA">Receitas</TabsTrigger>
          <TabsTrigger value="DESPESA">Despesas</TabsTrigger>
        </TabsList>
        {canWrite && (
          <FormDialog
            title="Nova Categoria"
            trigger={
              <Button>
                <Plus /> Nova Categoria
              </Button>
            }
          >
            {(close) => (
              <CategoryForm
                institutionId={institutionId}
                categories={categories}
                onSuccess={close}
              />
            )}
          </FormDialog>
        )}
      </div>
      <TabsContent value="RECEITA" className="mt-4">
        <CategoryList
          categories={receitas}
          all={categories}
          institutionId={institutionId}
          canWrite={canWrite}
        />
      </TabsContent>
      <TabsContent value="DESPESA" className="mt-4">
        <CategoryList
          categories={despesas}
          all={categories}
          institutionId={institutionId}
          canWrite={canWrite}
        />
      </TabsContent>
    </Tabs>
  );
}
