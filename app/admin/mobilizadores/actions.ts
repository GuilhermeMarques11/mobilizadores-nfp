'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function toggleAdminRole(
  targetUserId: string,
  currentRole: string,
) {
  const supabase = await createClient();

  // Verifica quem está logado
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado.');

  // Verifica se quem está logado é o admin
  const { data: currentUserProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (currentUserProfile?.role !== 'admin') {
    throw new Error('Você não pode alterar sua própria função.');
  }

  // Impede o admin de rebaixar a si mesmo (evita perder acesso)
  if (targetUserId === user.id) {
    throw new Error('Você não pode alterar sua própria função');
  }

  // Calula a nova role
  const newRole = currentRole === 'admin' ? 'mobilizer' : 'admin';

  // Atualiza no banco
  const { error } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', targetUserId);

  if (error) {
    console.error(error);
    throw new Error('Erro ao atualizar permissão.');
  }

  // Atualiza a tela do admin
  revalidatePath('/admin/mobilizadores');
  revalidatePath(`/admin/mobilizadores/${targetUserId}`);
}
