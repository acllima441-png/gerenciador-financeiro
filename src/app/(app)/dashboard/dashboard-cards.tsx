import {
  Wallet,
  TrendingUp,
  TrendingDown,
  LineChart,
  CalendarClock,
  CalendarCheck,
  Scale,
  Waves,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { getDashboardCards } from "@/lib/dashboard";

type Cards = Awaited<ReturnType<typeof getDashboardCards>>;

export function DashboardCards({ cards, fluxoCaixaMes }: { cards: Cards; fluxoCaixaMes: number }) {
  const items = [
    {
      label: "Saldo Atual",
      value: cards.saldoAtual,
      icon: Wallet,
      tone: cards.saldoAtual < 0 ? "text-destructive" : "text-foreground",
    },
    {
      label: "Receitas do Mês",
      value: cards.receitasMes,
      icon: TrendingUp,
      tone: "text-emerald-600",
    },
    {
      label: "Despesas do Mês",
      value: cards.despesasMes,
      icon: TrendingDown,
      tone: "text-destructive",
    },
    {
      label: "Saldo Previsto",
      value: cards.saldoPrevisto,
      icon: LineChart,
      tone: cards.saldoPrevisto < 0 ? "text-destructive" : "text-foreground",
    },
    {
      label: "Contas a Pagar",
      value: cards.contasAPagar,
      sub: `${cards.contasAPagarCount} em aberto`,
      icon: CalendarClock,
      tone: "text-destructive",
    },
    {
      label: "Contas a Receber",
      value: cards.contasAReceber,
      sub: `${cards.contasAReceberCount} em aberto`,
      icon: CalendarCheck,
      tone: "text-emerald-600",
    },
    {
      label: "Resultado do Mês",
      value: cards.resultadoMes,
      icon: Scale,
      tone: cards.resultadoMes < 0 ? "text-destructive" : "text-emerald-600",
    },
    {
      label: "Fluxo de Caixa (mês)",
      value: fluxoCaixaMes,
      icon: Waves,
      tone: fluxoCaixaMes < 0 ? "text-destructive" : "text-emerald-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {item.label}
            </CardTitle>
            <item.icon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className={`text-xl font-semibold ${item.tone}`}>{formatCurrency(item.value)}</p>
            {item.sub && <p className="text-xs text-muted-foreground">{item.sub}</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
