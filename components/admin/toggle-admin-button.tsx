'use client';

import { toggleAdminRole } from '@/app/admin/mobilizadores/actions';
import { useState } from 'react';
import { Button } from '../ui/button';
import { Shield, ShieldAlert } from 'lucide-react';

interface ToggleAdminButtonProps {
  targetUserId: string;
  currentRole: string;
}

export default function ToggleAdminButton({
  targetUserId,
  currentRole,
}: ToggleAdminButtonProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = currentRole === 'admin';

  const handleToggle = async () => {
    if (
      !confirm(
        `Tem certeza que deseja ${isAdmin ? 'remover' : 'dar'} acesso de Admin para este usuário?`,
      )
    ) {
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      await toggleAdminRole(targetUserId, currentRole);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao alterar permissão.',
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        onClick={handleToggle}
        disabled={isPending}
        className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer ${
          isAdmin
            ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
            : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
        }`}
      >
        {isAdmin ? (
          <ShieldAlert className="h-4 w-4" />
        ) : (
          <Shield className="h-4 w-4" />
        )}
        {isPending
          ? 'Alterando...'
          : isAdmin
            ? 'Remover Admin'
            : 'Tornar Admin'}
      </Button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
