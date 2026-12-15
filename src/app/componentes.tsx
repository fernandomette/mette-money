/**
 * Vitrine dos componentes base (card #10) e dos estados de tela (card #13), em /componentes.
 * Serve para revisar visual e acessibilidade enquanto as telas reais não existem.
 * Só dados fictícios. Sai junto com o template no card #19 (ou fica restrita ao desenvolvimento).
 */
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  ListItem,
  Panel,
  ScreenStateGate,
  SectionHeader,
  Select,
  StatusBadge,
  TextField,
  type ScreenStatus,
} from '@/components/ui';
import { maxContentWidth, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

const kinds = [
  { value: 'familiar', label: 'Familiar' },
  { value: 'empresarial', label: 'Empresarial / MEI' },
] as const;

type Kind = (typeof kinds)[number]['value'];

// Estados de tela para a vitrine. "Pronto" mostra os dados fictícios do ambiente atual.
const screenStates = [
  { value: 'ready', label: 'Pronto (com dados)' },
  { value: 'loading', label: 'Carregando' },
  { value: 'empty', label: 'Vazio' },
  { value: 'error', label: 'Erro' },
  { value: 'offline', label: 'Sem conexão' },
  { value: 'conflict', label: 'Conflito de versão' },
  { value: 'forbidden', label: 'Sem acesso' },
  { value: 'success', label: 'Sucesso' },
] as const;

type ScreenStateChoice = (typeof screenStates)[number]['value'];

// Ambientes fictícios para mostrar a regra: dados de outro ambiente nunca aparecem.
const workspaces = [
  { value: 'familiar', label: 'Financeiro familiar' },
  { value: 'outro', label: 'Outro ambiente' },
] as const;

type WorkspaceChoice = (typeof workspaces)[number]['value'];

function showcaseStatus(choice: ScreenStateChoice, onAction: (label: string) => void): ScreenStatus {
  const retry = { label: 'Tentar de novo', onPress: () => onAction('Tentar de novo') };
  switch (choice) {
    case 'ready':
    case 'loading':
    case 'success':
      return { kind: choice };
    case 'empty':
      return {
        kind: 'empty',
        title: 'Nenhuma despesa em dezembro',
        action: { label: 'Adicionar despesa', onPress: () => onAction('Adicionar despesa') },
      };
    case 'error':
    case 'offline':
      return { kind: choice, action: retry };
    case 'conflict':
      return { kind: 'conflict', action: { label: 'Recarregar', onPress: () => onAction('Recarregar') } };
    case 'forbidden':
      return {
        kind: 'forbidden',
        secondaryAction: { label: 'Trocar ambiente', onPress: () => onAction('Trocar ambiente') },
      };
  }
}

export default function ComponentsShowcase() {
  const colors = useThemeColors();
  const [email, setEmail] = useState('');
  const [kind, setKind] = useState<Kind | null>(null);
  const [lastAction, setLastAction] = useState('nenhuma');
  const [stateChoice, setStateChoice] = useState<ScreenStateChoice | null>('ready');
  const [workspace, setWorkspace] = useState<WorkspaceChoice | null>('familiar');
  const insets = useSafeAreaInsets();
  // Espaço para a barra de abas do template: no topo na web, embaixo no celular.
  const tabBarSpace = { top: Platform.OS === 'web' ? 72 : 0, bottom: Platform.OS === 'web' ? 0 : 80 };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.page,
        {
          paddingTop: insets.top + tabBarSpace.top + spacing.lg,
          paddingBottom: insets.bottom + tabBarSpace.bottom + spacing.xl,
        },
      ]}>
      <View style={styles.column}>
        <Text role="heading" aria-level={1} style={[styles.title, { color: colors.text }]}>
          Componentes base
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Vitrine para revisão. Use Tab, Shift+Tab, Enter e espaço para testar pelo teclado.
        </Text>

        <SectionHeader title="Botões" />
        <View style={styles.row}>
          <Button label="Salvar lançamento" onPress={() => setLastAction('Salvar lançamento')} />
          <Button
            label="Cancelar"
            variant="secondary"
            onPress={() => setLastAction('Cancelar')}
          />
          <Button
            label="Excluir conta"
            variant="danger"
            accessibilityHint="Apaga a conta e o histórico dela"
            onPress={() => setLastAction('Excluir conta')}
          />
        </View>
        <View style={styles.row}>
          <Button label="Desabilitado" onPress={() => {}} disabled />
          <Button label="Entrando" onPress={() => {}} loading />
        </View>
        <Text aria-live="polite" style={[styles.body, { color: colors.textSecondary }]}>
          Última ação: {lastAction}
        </Text>

        <SectionHeader title="Campos" />
        <View style={styles.stack}>
          <TextField
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="usuario@exemplo.com"
            hint="Use o e-mail do convite."
            keyboardType="email-address"
            autoComplete="email"
          />
          <TextField label="Senha" value="" secureTextEntry error="Informe a senha." />
          <TextField label="Moeda" value="BRL" editable={false} />
          <Select label="Tipo de ambiente" options={kinds} value={kind} onChange={setKind} />
        </View>

        <SectionHeader title="Painéis e listas" />
        <View style={styles.stack}>
          <Panel title="Saldo disponível" value="R$ 8.450,00" detail="4 contas · investimentos ocultos" />
          <Panel title="Apartamento">
            <ListItem title="Condomínio" value="R$ 480,00" status={{ tone: 'success', label: 'Pago' }} />
            <ListItem
              title="Energia"
              detail="Vence 15/12"
              value="R$ 180,00"
              status={{ tone: 'warning', label: 'Pendente' }}
              onPress={() => setLastAction('Abrir Energia')}
            />
            <ListItem
              title="Internet"
              detail="Venceu 10/12"
              value="R$ 120,00"
              status={{ tone: 'error', label: 'Atrasado' }}
              onPress={() => setLastAction('Abrir Internet')}
            />
          </Panel>
        </View>

        <SectionHeader title="Status" />
        <View style={styles.row}>
          <StatusBadge tone="success" label="Pago" />
          <StatusBadge tone="warning" label="Pendente" />
          <StatusBadge tone="error" label="Atrasado" />
          <StatusBadge tone="neutral" label="Rascunho" />
        </View>

        <SectionHeader title="Estados de tela" />
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Os dados fictícios abaixo são do ambiente &quot;Financeiro familiar&quot;. Troque o
          ambiente: a tela mostra &quot;Carregando&quot; em vez dos dados do ambiente anterior.
        </Text>
        <View style={styles.stack}>
          <Select
            label="Estado da tela"
            options={screenStates}
            value={stateChoice}
            onChange={setStateChoice}
          />
          <Select label="Ambiente" options={workspaces} value={workspace} onChange={setWorkspace} />
          <ScreenStateGate
            status={showcaseStatus(stateChoice ?? 'ready', setLastAction)}
            workspaceId={workspace}
            dataWorkspaceId="familiar">
            <Panel title="Saldo do ambiente" value="R$ 8.450,00" detail="Financeiro familiar · 4 contas" />
          </ScreenStateGate>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: spacing.lg, alignItems: 'center' },
  column: { width: '100%', maxWidth: maxContentWidth, gap: spacing.sm },
  title: textStyles.title1,
  body: textStyles.body,
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stack: { gap: spacing.md },
});
