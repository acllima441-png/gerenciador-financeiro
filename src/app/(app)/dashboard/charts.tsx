"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useChartColors } from "@/lib/chart-colors";
import { formatCurrency } from "@/lib/format";

const currencyTick = (v: number) => formatCurrency(v).replace("R$", "").trim();

export function ReceitasDespesasChart({
  data,
}: {
  data: { name: string; Receitas: number; Despesas: number }[];
}) {
  const colors = useChartColors();
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} />
        <XAxis dataKey="name" stroke={colors.axis} fontSize={12} tickLine={false} axisLine={{ stroke: colors.grid }} />
        <YAxis stroke={colors.axis} fontSize={12} tickLine={false} axisLine={false} tickFormatter={currencyTick} width={64} />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="Receitas" fill={colors.entradas} radius={[3, 3, 0, 0]} maxBarSize={48} />
        <Bar dataKey="Despesas" fill={colors.saidas} radius={[3, 3, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function EvolucaoMensalChart({
  data,
}: {
  data: { name: string; Receitas: number; Despesas: number }[];
}) {
  const colors = useChartColors();
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} />
        <XAxis dataKey="name" stroke={colors.axis} fontSize={12} tickLine={false} axisLine={{ stroke: colors.grid }} />
        <YAxis stroke={colors.axis} fontSize={12} tickLine={false} axisLine={false} tickFormatter={currencyTick} width={64} />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="Receitas" stroke={colors.entradas} strokeWidth={2} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="Despesas" stroke={colors.saidas} strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ComparativoInstituicoesChart({
  data,
}: {
  data: { name: string; Receitas: number; Despesas: number; Saldo: number }[];
}) {
  const colors = useChartColors();
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} />
        <XAxis dataKey="name" stroke={colors.axis} fontSize={12} tickLine={false} axisLine={{ stroke: colors.grid }} />
        <YAxis stroke={colors.axis} fontSize={12} tickLine={false} axisLine={false} tickFormatter={currencyTick} width={64} />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="Receitas" fill={colors.entradas} radius={[3, 3, 0, 0]} maxBarSize={32} />
        <Bar dataKey="Despesas" fill={colors.saidas} radius={[3, 3, 0, 0]} maxBarSize={32} />
        <Bar dataKey="Saldo" fill={colors.saldo} radius={[3, 3, 0, 0]} maxBarSize={32} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const FALLBACK_COLORS = ["#2a78d6", "#1baf7a", "#eda100", "#4a3aa7", "#e34948"];

export function CategoriaBarChart({
  data,
}: {
  data: { name: string; value: number; color: string | null }[];
}) {
  const colors = useChartColors();
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 36)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 8, right: 24, left: 8, bottom: 0 }}
      >
        <CartesianGrid horizontal={false} stroke={colors.grid} />
        <XAxis type="number" stroke={colors.axis} fontSize={12} tickLine={false} axisLine={false} tickFormatter={currencyTick} />
        <YAxis type="category" dataKey="name" stroke={colors.axis} fontSize={12} tickLine={false} axisLine={false} width={120} />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
        <Bar dataKey="value" radius={[0, 3, 3, 0]} maxBarSize={20}>
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={entry.color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
