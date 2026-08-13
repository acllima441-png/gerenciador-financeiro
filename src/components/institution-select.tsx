"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { Institution } from "@prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function InstitutionSelect({
  institutions,
  selectedId,
  paramName = "instituicaoId",
}: {
  institutions: Institution[];
  selectedId: string | undefined;
  paramName?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (institutions.length <= 1) return null;

  const items = Object.fromEntries(institutions.map((i) => [i.id, i.name]));

  return (
    <Select
      items={items}
      value={selectedId}
      onValueChange={(value) => {
        if (!value) return;
        const params = new URLSearchParams(searchParams.toString());
        params.set(paramName, value);
        router.push(`${pathname}?${params.toString()}`);
      }}
    >
      <SelectTrigger className="w-56">
        <SelectValue placeholder="Selecione a instituição" />
      </SelectTrigger>
      <SelectContent>
        {institutions.map((inst) => (
          <SelectItem key={inst.id} value={inst.id}>
            {inst.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
