/**
 * /workspaces/new — "Novo ambiente" (spec seções 10.1 e 11): nome, tipo, moeda e fuso.
 * Exige autorização de criação; sem ela, mostra "sem acesso". DADOS FICTÍCIOS na Etapa 01:
 * o ambiente não é gravado em lugar nenhum; ao criar, o app só segue para o início.
 */
import { router } from 'expo-router';

import { Button, FormErrorSummary, ScreenState, Select, TextField, useZodForm } from '@/components/ui';
import { currencies, currencyCodes } from '@/domain/money';
import { useWorkspaceScenario } from '@/features/ambientes/cenario';
import { TelaCheia } from '@/features/ambientes/tela-cheia';
import { timezoneOptions, workspaceTypeOptions } from '@/features/ambientes/textos';
import { novoAmbienteInicial, novoAmbienteSchema, workspaceNameLimits } from '@/schemas/novo-ambiente';

const currencyOptions = currencyCodes.map((code) => ({ value: code, label: `${currencies[code].name} (${code})` }));

/** Valor atual do campo como opção válida da lista, ou `null` se ainda não escolhido. */
function pick<T extends string>(options: readonly { value: T }[], value: string): T | null {
  return options.find((option) => option.value === value)?.value ?? null;
}

export default function NovoAmbienteScreen() {
  const { name, scenario } = useWorkspaceScenario();
  const form = useZodForm(novoAmbienteSchema, novoAmbienteInicial);
  const voltar = () => router.replace({ pathname: '/workspaces', params: { cenario: name, trocar: '1' } });

  // TODO(#22): `canCreate` vem do cenário fictício da URL; a autorização real é validada no servidor.
  if (!scenario.canCreate) {
    return (
      <TelaCheia title="Novo ambiente">
        <ScreenState
          kind="forbidden"
          title="Sem autorização para criar ambiente"
          message="Criar um ambiente exige uma autorização da administração. Peça um convite de criação."
          action={{ label: 'Voltar para ambientes', onPress: voltar }}
        />
      </TelaCheia>
    );
  }

  return (
    <TelaCheia title="Novo ambiente" subtitle="O ambiente guarda as finanças de uma casa ou grupo. Você será o proprietário.">
      <TextField
        label="Nome"
        value={form.values.nome}
        error={form.errors.nome}
        hint={`De ${workspaceNameLimits.min} a ${workspaceNameLimits.max} caracteres. Ex.: Financeiro familiar`}
        maxLength={workspaceNameLimits.max}
        autoCapitalize="sentences"
        onChangeText={(text) => form.setValue('nome', text)}
      />
      <Select
        label="Tipo"
        options={workspaceTypeOptions}
        value={pick(workspaceTypeOptions, form.values.tipo)}
        error={form.errors.tipo}
        onChange={(value) => form.setValue('tipo', value)}
      />
      <Select
        label="Moeda"
        options={currencyOptions}
        value={pick(currencyOptions, form.values.moeda)}
        error={form.errors.moeda}
        onChange={(value) => form.setValue('moeda', value)}
      />
      <Select
        label="Fuso horário"
        options={timezoneOptions}
        value={pick(timezoneOptions, form.values.fuso)}
        error={form.errors.fuso}
        onChange={(value) => form.setValue('fuso', value)}
      />
      <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      {/* Etapa 01: nada é gravado. Na Etapa 02, `createWorkspace` na API e entrada no ambiente novo. */}
      <Button label="Criar ambiente" onPress={form.handleSubmit(() => router.replace('/'))} />
      <Button variant="secondary" label="Cancelar" onPress={voltar} />
    </TelaCheia>
  );
}
