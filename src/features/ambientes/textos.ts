/**
 * Textos e rótulos das telas de ambientes (card #15). Só textos de interface, sem dados.
 */
import type { Href } from 'expo-router';

import type { InactiveReason, WorkspaceRole } from '@/domain/workspace';
import type { WorkspaceTimezone, WorkspaceType } from '@/schemas/novo-ambiente';

export const roleLabels: Record<WorkspaceRole, string> = {
  proprietario: 'Proprietário',
  admin: 'Administrador',
  membro: 'Membro',
};

export const workspaceTypeOptions: readonly { value: WorkspaceType; label: string }[] = [
  { value: 'familiar', label: 'Familiar' },
  { value: 'pessoal', label: 'Pessoal' },
  { value: 'compartilhado', label: 'Compartilhado' },
];

export const timezoneOptions: readonly { value: WorkspaceTimezone; label: string }[] = [
  { value: 'America/Sao_Paulo', label: 'Brasília (America/Sao_Paulo)' },
  { value: 'America/Manaus', label: 'Manaus (America/Manaus)' },
  { value: 'America/Fortaleza', label: 'Fortaleza (America/Fortaleza)' },
  { value: 'America/Rio_Branco', label: 'Rio Branco (America/Rio_Branco)' },
  { value: 'America/Noronha', label: 'Fernando de Noronha (America/Noronha)' },
  { value: 'Europe/Lisbon', label: 'Lisboa (Europe/Lisbon)' },
  { value: 'America/New_York', label: 'Nova York (America/New_York)' },
];

/** Texto da tela de acesso inativo por motivo (spec seção 3, Permissões). */
export const inactiveTexts: Record<InactiveReason, { title: string; message: string }> = {
  usuario: {
    title: 'Acesso temporariamente bloqueado',
    message:
      'Seu usuário está inativo, então nenhum ambiente pode ser aberto. Entre em contato com a administração para solicitar reativação.',
  },
  vinculo: {
    title: 'Acesso a este ambiente bloqueado',
    message:
      'Seu vínculo com este ambiente foi inativado. Entre em contato com a administração do ambiente para solicitar reativação.',
  },
  ambiente: {
    title: 'Ambiente temporariamente bloqueado',
    message:
      'Este ambiente foi inativado e está bloqueado para todos os membros. Entre em contato com a administração para solicitar reativação.',
  },
};

/**
 * Rotas de acesso do card #14 (/login e /invite). Enquanto o #14 não entra, elas ainda não
 * existem; o `as Href` evita que as rotas tipadas do Expo acusem erro até lá.
 */
export const accessRoutes = {
  login: '/login' as Href,
  invite: '/invite' as Href,
};
