import Link from "next/link";
import { AlertTriangle, Clock, TrendingDown } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { formatCurrency } from "@/lib/format";

export type DashboardAlert = {
  type: "vencida" | "proxima" | "saldo-baixo";
  message: string;
  href: string;
};

export function DashboardAlerts({ alerts }: { alerts: DashboardAlert[] }) {
  if (alerts.length === 0) return null;

  const icons = {
    vencida: AlertTriangle,
    proxima: Clock,
    "saldo-baixo": TrendingDown,
  };

  return (
    <div className="space-y-2">
      {alerts.map((alert, i) => {
        const Icon = icons[alert.type];
        return (
          <Alert key={i} variant={alert.type === "proxima" ? "default" : "destructive"}>
            <Icon className="size-4" />
            <AlertTitle className="sr-only">Alerta</AlertTitle>
            <AlertDescription>
              <Link href={alert.href} className="underline">
                {alert.message}
              </Link>
            </AlertDescription>
          </Alert>
        );
      })}
    </div>
  );
}

export function buildAlerts(params: {
  overdueCount: number;
  overdueTotal: number;
  dueSoonCount: number;
  lowBalanceAccounts: { bank: string; conta: string; saldoAtual: number }[];
}): DashboardAlert[] {
  const alerts: DashboardAlert[] = [];

  if (params.overdueCount > 0) {
    alerts.push({
      type: "vencida",
      message: `${params.overdueCount} conta(s) vencida(s) totalizando ${formatCurrency(params.overdueTotal)}.`,
      href: "/contas-pagar",
    });
  }

  if (params.dueSoonCount > 0) {
    alerts.push({
      type: "proxima",
      message: `${params.dueSoonCount} conta(s) vencendo nos próximos 7 dias.`,
      href: "/contas-pagar",
    });
  }

  for (const acc of params.lowBalanceAccounts) {
    alerts.push({
      type: "saldo-baixo",
      message: `Saldo negativo em ${acc.bank} - ${acc.conta}: ${formatCurrency(acc.saldoAtual)}.`,
      href: "/contas-bancarias",
    });
  }

  return alerts;
}
