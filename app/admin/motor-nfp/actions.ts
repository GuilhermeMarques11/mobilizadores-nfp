'use server';

import { NfpProcessResult } from '@/lib/nfp-engine';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function saveNfpBatch(
  month: number,
  year: number,
  result: NfpProcessResult,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Salva o Lote
  const { data: batch, error: batchError } = await supabase
    .from('nfp_batches')
    .insert({
      month,
      year,
      summary_json: result.summary,
      created_by: user?.id,
    })
    .select('id')
    .single();

  if (batchError || !batch) {
    console.error('Erro batch:', batchError);
    throw new Error('Erro ao salvar lote no banco.');
  }

  // Prepara os itens para inserção em massa
  const itemsToInsert = [
    ...result.eligibleItems.map((item) => ({
      batch_id: batch.id,
      cpf: item.cpf,
      type: 'eligible',
      cpf_record_id: item.cpfRecordId,
      mobilizer_name: item.mobilizerName,
      total_notas: item.totalNotas,
      total_creditos: item.totalCreditos,
      repasse: item.repasse20,
      occurrences: item.occurrences,
    })),
    ...result.investigationItems.map((item) => ({
      batch_id: batch.id,
      cpf: item.cpf,
      type: 'investigation',
      cpf_record_id: null,
      mobilizer_name: item.mobilizerName,
      total_notas: item.totalNotas,
      total_creditos: item.totalCreditos,
      repasse: 0,
      occurrences: item.occurrences,
      reason_label: item.reasonLabel,
    })),
  ];

  // Salva os Itens
  if (itemsToInsert.length > 0) {
    const { error: itemsError } = await supabase
      .from('nfp_items')
      .insert(itemsToInsert);
    if (itemsError) {
      console.error('Erro items:', itemsError);
      // O ideal em produção é apagar o batch criado se os itens falharem (rollback),
      // mas para o MVP, só lançamos o erro.
      throw new Error('Erro ao salvar itens do lote.');
    }
  }

  revalidatePath('/admin/nfp/historico');
  return { success: true, batchId: batch.id };
}
