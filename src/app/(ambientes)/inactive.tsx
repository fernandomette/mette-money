/**
 * /inactive — "Acesso inativo" (spec seções 3 e 10.1). O motivo vem de `?motivo=`:
 * - usuario: usuário inativo, todos os ambientes bloqueados;
 * - vinculo: vínculo inativo, só aquele ambiente bloqueado;
 * - ambiente: ambiente inativo, bloqueado para todos os membros.
 * O alerta de "usuário inativo" na tela de login é do card #14; esta é a tela cheia.
 */
import { router, useLocalSearchParams } from 'expo-router';

import { Button, Panel } from '@/components/ui';
import { isActiveMembership, isInactiveReason, type InactiveReason } from '@/domain/workspace';
import { useWorkspaceScenario } from '@/features/ambientes/cenario';
import { TelaCheia } from '@/features/ambientes/tela-cheia';
import { accessRoutes, inactiveTexts } from '@/features/ambientes/textos';

export default function AcessoInativoScreen() {
  const params = useLocalSearchParams<{ motivo?: string | string[] }>();
  const value = Array.isArray(params.motivo) ? params.motivo[0] : params.motivo;
  // Sem motivo válido, assume o caso mais restritivo.
  const reason: InactiveReason = isInactiveReason(value) ? value : 'usuario';
  const { name, scenario } = useWorkspaceScenario();
  const texts = inactiveTexts[reason];

  // Vínculo ou ambiente bloqueado não impede os outros ambientes do usuário.
  const temOutros =
    reason !== 'usuario' && scenario.userStatus === 'ativo' && scenario.memberships.some(isActiveMembership);

  return (
    <TelaCheia title="Acesso inativo">
      <Panel title={texts.title} detail={texts.message} testID="acesso-inativo" />
      {/* Etapa 01: "Sair" só navega; na Etapa 02 encerra a sessão de verdade. */}
      <Button label="Sair" onPress={() => router.replace(accessRoutes.login)} />
      {temOutros ? (
        <Button
          variant="secondary"
          label="Escolher outro ambiente"
          onPress={() => router.replace({ pathname: '/workspaces', params: { cenario: name, trocar: '1' } })}
        />
      ) : null}
    </TelaCheia>
  );
}
