"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { DailyCashFlow } from "@/lib/cashflow";
import { useChartColors } from "@/lib/chart-colors";
import { formatCurrency, formatDate } from "@/lib/format";

export function CashflowChart({ data }: { data: DailyCashFlow[] }) {
  const colors = useChartColors();

  return (
    <ResponsiveContainer width="100%" height={320}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} />
        <XAxis
          dataKey="date"
          tickFormatter={(d) => formatDate(d).slice(0, 5)}
          stroke={colors.axis}
          fontSize={12}
          tickLine={false}
          axisLine={{ stroke: colors.grid }}
        />
        <YAxis
          stroke={colors.axis}
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatCurrency(v).replace("R$", "").trim()}
          width={70}
        />
        <Tooltip
          formatter={(value) => formatCurrency(Number(value))}
          labelFormatter={(d) => formatDate(d as string)}
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar
          dataKey="entradas"
          name="Entradas"
          fill={colors.entradas}
          radius={[3, 3, 0, 0]}
          maxBarSize={24}
        />
        <Bar
          dataKey="saidas"
          name="Saídas"
          fill={colors.saidas}
          radius={[3, 3, 0, 0]}
          maxBarSize={24}
        />
        <Line
          type="monotone"
          dataKey="saldoAcumulado"
          name="Saldo Acumulado"
          stroke={colors.saldo}
          strokeWidth={2}
          dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
