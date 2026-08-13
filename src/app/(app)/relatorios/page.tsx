import { FileBarChart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Relatórios</h1>
        <p className="text-muted-foreground">
          Exportação de relatórios em PDF, Excel e CSV.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <FileBarChart className="size-10" />
          <p>
            Os relatórios gerenciais (Receitas, Despesas, Fluxo de Caixa, Balancete,
            Demonstrativo Financeiro) e exportação em PDF/Excel/CSV estão planejados
            para a próxima fase do sistema.
          </p>
          <p className="text-sm">
            Enquanto isso, use o Dashboard e o Fluxo de Caixa para acompanhar os
            indicadores, ou as listagens de Receitas e Despesas para consultas
            detalhadas.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
