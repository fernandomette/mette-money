/**
 * /workspaces — "Escolher ambiente" (spec seções 3, 10.1 e 11). DADOS FICTÍCIOS na Etapa 01.
 *
 * Regras visuais (spec seção 3, fluxo 2):
 * - zero vínculos: tela de convite/aguardo; com autorização de criação, convida a criar o primeiro;
 * - um vínculo: entrada direta (a menos que venha de "trocar ambiente", com `?trocar=1`);
 * - vários vínculos: sempre escolher.
 * Só vínculos ativos aparecem; se todos estiverem bloqueados, vai para /inactive.
 */
import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { Button, ListItem, Panel, ScreenState } from '@/components/ui';
import { decideWorkspaceEntry } from '@/domain/workspace';
import { useWorkspaceScenario } from '@/features/ambientes/cenario';
import { TelaCheia } from '@/features/ambientes/tela-cheia';
import { accessRoutes, roleLabels } from '@/features/ambientes/textos';

export default function EscolherAmbienteScreen() {
  const { name, scenario } = useWorkspaceScenario();
  const { trocar } = useLocalSearchParams<{ trocar?: string }>();
  const entry = decideWorkspaceEntry(scenario);

  if (entry.kind === 'bloqueado') {
    return <Redirect href={{ pathname: '/inactive', params: { motivo: entry.reason, cenario: name } }} />;
  }
  // Entrada direta. Até as rotas do ambiente existirem (card #16), "entrar" leva ao início.
  if (entry.kind === 'entrar-direto' && trocar !== '1') return <Redirect href="/" />;

  const workspaces =
    entry.kind === 'escolher' ? entry.workspaces : entry.kind === 'entrar-direto' ? [entry.workspace] : [];
  const criarAmbiente = () => router.push({ pathname: '/workspaces/new', params: { cenario: name } });
  const tenhoConvite = () => router.push(accessRoutes.invite);

  if (workspaces.length === 0) {
    return (
      <TelaCheia title="Escolher ambiente">
        {scenario.canCreate ? (
          <ScreenState
            kind="empty"
            title="Crie seu primeiro ambiente"
            message="Você ainda não participa de nenhum ambiente, mas tem autorização para criar um."
            action={{ label: 'Criar ambiente', onPress: criarAmbiente }}
            secondaryAction={{ label: 'Tenho um convite', onPress: tenhoConvite }}
          />
        ) : (
          <ScreenState
            kind="empty"
            title="Aguardando convite"
            message="Você ainda não tem acesso a nenhum ambiente. Quando alguém convidar você, o ambiente aparece aqui."
            action={{ label: 'Tenho um convite', onPress: tenhoConvite }}
            secondaryAction={{ label: 'Sair', onPress: () => router.replace(accessRoutes.login) }}
          />
        )}
      </TelaCheia>
    );
  }

  const quantos = workspaces.length === 1 ? 'Você tem acesso a 1 ambiente.' : `Você tem acesso a ${workspaces.length} ambientes.`;

  return (
    <TelaCheia title="Escolher ambiente" subtitle={`${quantos} Escolha em qual quer entrar.`}>
      <Panel title="Seus ambientes">
        {workspaces.map((workspace) => (
          <ListItem
            key={workspace.workspaceId}
            title={workspace.workspaceName}
            detail={roleLabels[workspace.role]}
            status={{ tone: 'success', label: 'Ativo' }}
            // Até as rotas do ambiente existirem (card #16), "entrar" leva ao início.
            onPress={() => router.replace('/')}
          />
        ))}
      </Panel>
      {scenario.canCreate ? <Button variant="secondary" label="Criar ambiente" onPress={criarAmbiente} /> : null}
    </TelaCheia>
  );
}
