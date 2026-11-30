import { NfpEligibleTable } from '@/components/admin/motor-nfp/nfp-eligible-table';
import { NfpInvestigationTable } from '@/components/admin/motor-nfp/nfp-investigation-table';
import { NfpSummaryCard } from '@/components/admin/motor-nfp/nfp-summary-card';
import { NfpSummary } from '@/lib/nfp-engine';
import { createClient } from '@/lib/supabase/server';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

export const instant = false;

export default async function NfpDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();

  // Busca o lote (para o resumo)
  const { data: batch, error: batchError } = await supabase
    .from('nfp_batches')
    .select('id, month, year, summary_json')
    .eq('id', id)
    .single();

  if (batchError || !batch) {
    return notFound();
  }

  // Busca todos os Items vinculados a este Lote
  const { data: items, error: itemsError } = await supabase
    .from('nfp_items')
    .select('*')
    .eq('batch_id', id);

  if (itemsError) {
    return (
      <div className="p-6 text-red-600">Erro ao carregar itens do lote.</div>
    );
  }

  // Adapta os dados do banco para o formato que os componentes esperam
  const eligibleItems =
    items
      ?.filter((item) => item.type === 'eligible')
      .map((item) => ({
        cpf: item.cpf,
        cpfRecordId: item.cpf_record_id ?? '',
        userId: '',
        mobilizerName: item.mobilizer_name ?? 'Sem nome',
        totalNotas: Number(item.total_notas),
        totalCreditos: Number(item.total_creditos),
        repasse20: Number(item.repasse),
        occurrences: item.occurrences,
      })) || [];

  const investigationItems =
    items
      ?.filter((i) => i.type === 'investigation')
      .map((i) => ({
        cpf: i.cpf,
        // Como já salvamos a label no banco, não precisamos da lógica do reason
        reason: 'OTHER_STATUS' as const,
        reasonLabel: i.reason_label || 'Outro motivo',
        cpfStatus: null,
        userId: null,
        mobilizerName: i.mobilizer_name,
        totalNotas: Number(i.total_notas),
        totalCreditos: Number(i.total_creditos),
        occurrences: i.occurrences,
      })) || [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/motor-nfp/historico"
          className="rounded-full p-2 hover:bg-muted transition-colors"
        >
          <ArrowLeft className="h5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold">
            Detalhes do Lote - {String(batch.month).padStart(2, '0')}/
            {batch.year}
          </h1>
          <p className="text-sm text-muted-foreground">
            Relatório congelado do processamento realizado.
          </p>
        </div>
      </header>

      <NfpSummaryCard
        month={batch.month}
        year={batch.year}
        summary={batch.summary_json as unknown as NfpSummary}
      />

      {eligibleItems.length > 0 ? (
        <NfpEligibleTable items={eligibleItems} />
      ) : (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Nenhum repasse elegível neste lote.
        </div>
      )}

      {investigationItems.length > 0 ? (
        <NfpInvestigationTable items={investigationItems} />
      ) : (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Nenhum CPF em investigação neste lote.
        </div>
      )}
    </div>
  );
}
