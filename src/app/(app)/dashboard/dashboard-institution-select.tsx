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

export const ALL_INSTITUTIONS = "ALL";

export function DashboardInstitutionSelect({
  institutions,
  selected,
}: {
  institutions: Institution[];
  selected: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (institutions.length <= 1) return null;

  const items: Record<string, string> = { [ALL_INSTITUTIONS]: "Consolidado (todas)" };
  for (const inst of institutions) items[inst.id] = inst.name;

  return (
    <Select
      items={items}
      value={selected}
      onValueChange={(value) => {
        if (!value) return;
        const params = new URLSearchParams(searchParams.toString());
        params.set("instituicaoId", value);
        router.push(`${pathname}?${params.toString()}`);
      }}
    >
      <SelectTrigger className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_INSTITUTIONS}>Consolidado (todas)</SelectItem>
        {institutions.map((inst) => (
          <SelectItem key={inst.id} value={inst.id}>
            {inst.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
