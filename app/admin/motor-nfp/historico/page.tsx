import { NfpSummary } from '@/lib/nfp-engine';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { connection } from 'next/server';

export const instant = false;

const brl = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default async function NfpHistoryPage() {
  await connection();
  const supabase = await createClient();

  // Busca os lotes, trazendo o resumo em JSONB e o nome de quem criou
  const { data: batches, error } = await supabase
    .from('nfp_batches')
    .select(
      `
    id,
    month,
    year,
    summary_json,
    created_at,
    profiles:created_by(full_name)
    `,
    )
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Erro ao carregar histórico: {error.message}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Histórico do Motor NFP</h1>
          <p className="text-sm text-muted-foreground">
            Consulte os lotes processados e os repasses gerados.
          </p>
        </div>
        <Link
          href="/admin/motor-nfp"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Processar Novo Lote
        </Link>
      </header>

      <div className="rounded-lg border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted-50">
              <tr>
                <th className="px-4 py-3 text-left">Referência</th>
                <th className="px-4 py-3 text-left">Processado em</th>
                <th className="px-4 py-3 text-left">Elegíveis</th>
                <th className="px-4 py-3 text-left">Investigações</th>
                <th className="px-4 py-3 text-left">Total Repasse</th>
              </tr>
            </thead>
            <tbody>
              {batches?.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    Nenhum lote processado ainda.
                  </td>
                </tr>
              )}

              {batches?.map((batch) => {
                const summary = batch.summary_json as unknown as NfpSummary;
                const profiles = batch.profiles as
                  | { full_name: string | null }
                  | { full_name: string | null }[]
                  | null;

                const creatorName = Array.isArray(profiles)
                  ? profiles[0]?.full_name
                  : profiles?.full_name;

                return (
                  <tr
                    key={batch.id}
                    className="border-b last:border-0 hover:bg-muted/3"
                  >
                    <td className="px-4 py-3 font-medium">
                      {String(batch.month).padStart(2, '0')}/{batch.year}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(batch.created_at).toLocaleDateString('pt-BR')}
                      {creatorName && (
                        <span className="block text-xs">por {creatorName}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {summary?.eligibleCount || 0} CPFs
                    </td>
                    <td className="px-4 py-3 text-right">
                      {summary?.investigationCount || 0} CPFs
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                      {brl(summary?.totalRepasse20 || 0)}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-400">
                      <Link href={`/admin/motor-nfp/historico/${batch.id}`}>
                        Ver detalhes
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
