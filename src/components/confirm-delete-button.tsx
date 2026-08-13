"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ConfirmDeleteButton({
  action,
  confirmMessage = "Tem certeza que deseja excluir este item?",
}: {
  action: () => Promise<{ error?: string } | void>;
  confirmMessage?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-8 text-destructive hover:text-destructive"
      disabled={pending}
      onClick={() => {
        if (!confirm(confirmMessage)) return;
        startTransition(async () => {
          const result = await action();
          if (result?.error) {
            toast.error(result.error);
          } else {
            toast.success("Excluído com sucesso.");
          }
        });
      }}
    >
      <Trash2 className="size-4" />
    </Button>
  );
}
