"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PeriodFilter({
  defaultStart,
  defaultEnd,
}: {
  defaultStart: string;
  defaultEnd: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set(key, value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="space-y-1">
        <Label htmlFor="start" className="text-xs">De</Label>
        <Input
          id="start"
          type="date"
          defaultValue={searchParams.get("inicio") ?? defaultStart}
          onChange={(e) => setParam("inicio", e.target.value)}
          className="w-40"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="end" className="text-xs">Até</Label>
        <Input
          id="end"
          type="date"
          defaultValue={searchParams.get("fim") ?? defaultEnd}
          onChange={(e) => setParam("fim", e.target.value)}
          className="w-40"
        />
      </div>
    </div>
  );
}
