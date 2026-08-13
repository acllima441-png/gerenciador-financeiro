import { verifySession } from "@/lib/dal";
import { resolveInstitutionScope } from "@/lib/scope";
import { getCashFlow, getSaldoProjetado } from "@/lib/cashflow";
import { InstitutionSelect } from "@/components/institution-select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate, toDateInputValue } from "@/lib/format";
import { PeriodFilter } from "./period-filter";
import { CashflowChart } from "./cashflow-chart";

function firstDayOfMonth() {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

export default async function CashFlowPage({
  searchParams,
}: {
  searchParams: Promise<{ instituicaoId?: string; inicio?: string; fim?: string }>;
}) {
  const session = await verifySession();
  const { instituicaoId, inicio, fim } = await searchParams;
  const { institutions, selectedId } = await resolveInstitutionScope(
    session,
    instituicaoId,
  );

  const defaultStart = toDateInputValue(firstDayOfMonth());
  const defaultEnd = toDateInputValue(new Date());
  const start = new Date(inicio || defaultStart);
  const end = new Date(fim || defaultEnd);

  const days = selectedId ? await getCashFlow(selectedId, start, end) : [];
  const projetado = selectedId ? await getSaldoProjetado(selectedId) : null;

  const totalEntradas = days.reduce((s, d) => s + d.entradas, 0);
  const totalSaidas = days.reduce((s, d) => s + d.saidas, 0);
  const resultado = totalEntradas - totalSaidas;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Fluxo de Caixa</h1>
          <p className="text-muted-foreground">Entradas, saídas e saldo ao longo do tempo.</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <InstitutionSelect institutions={institutions} selectedId={selectedId} />
          <PeriodFilter defaultStart={defaultStart} defaultEnd={defaultEnd} />
        </div>
      </div>

      {selectedId ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Entradas no período</CardTitle>
              </CardHeader>
              <CardContent className="text-xl font-semibold text-emerald-600">
                {formatCurrency(totalEntradas)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Saídas no período</CardTitle>
              </CardHeader>
              <CardContent className="text-xl font-semibold text-destructive">
                {formatCurrency(totalSaidas)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Resultado do período</CardTitle>
              </CardHeader>
              <CardContent
                className={`text-xl font-semibold ${resultado < 0 ? "text-destructive" : "text-emerald-600"}`}
              >
                {formatCurrency(resultado)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Saldo Projetado</CardTitle>
              </CardHeader>
              <CardContent className="text-xl font-semibold">
                {formatCurrency(projetado?.saldoProjetado ?? 0)}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Entradas x Saídas e Saldo Acumulado</CardTitle>
            </CardHeader>
            <CardContent>
              <CashflowChart data={days} />
            </CardContent>
          </Card>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead className="text-right">Entradas</TableHead>
                  <TableHead className="text-right">Saídas</TableHead>
                  <TableHead className="text-right">Saldo do Dia</TableHead>
                  <TableHead className="text-right">Saldo Acumulado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {days.map((d) => (
                  <TableRow key={d.date}>
                    <TableCell>{formatDate(d.date)}</TableCell>
                    <TableCell className="text-right text-emerald-600">
                      {d.entradas > 0 ? formatCurrency(d.entradas) : "—"}
                    </TableCell>
                    <TableCell className="text-right text-destructive">
                      {d.saidas > 0 ? formatCurrency(d.saidas) : "—"}
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(d.saldoDia)}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(d.saldoAcumulado)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      ) : (
        <p className="text-muted-foreground">
          Nenhuma instituição disponível para o seu usuário.
        </p>
      )}
    </div>
  );
}
