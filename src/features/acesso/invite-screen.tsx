import { router } from 'expo-router';

import { AlertBanner, Button, FormErrorSummary, Panel, TextField, useZodForm } from '@/components/ui';

import { conviteFicticio } from './dados-ficticios';
import { useEstadoDaUrl } from './estado';
import { conviteSchema, tamanhoMinimoSenha } from './schemas';
import { LinkAcesso, LinksAcesso, TelaAcesso } from './tela-acesso';

const estados = ['expirado', 'invalido'] as const;

/**
 * /invite — primeiro acesso por convite (spec seção 3, fluxos 1 e 3): ver o convite,
 * criar a senha e seguir para a verificação do navegador. Sem cadastro público.
 * `?estado=expirado` e `?estado=invalido` mostram o convite que não vale mais.
 */
export function InviteScreen() {
  const estado = useEstadoDaUrl(estados);
  const form = useZodForm(conviteSchema, { senha: '', confirmacao: '' });
  const aceitar = form.handleSubmit(() => router.push('/verify'));

  if (estado) {
    return (
      <TelaAcesso title="Convite">
        {estado === 'expirado' ? (
          <AlertBanner
            tone="warning"
            title="Convite expirado"
            message="Este convite venceu. Peça a quem convidou você para enviar um novo."
          />
        ) : (
          <AlertBanner
            tone="error"
            title="Convite inválido"
            message="Este convite não vale mais: ele já foi usado, foi cancelado ou o link está incompleto. Peça um novo convite."
          />
        )}
        <LinksAcesso>
          <LinkAcesso href="/login" label="Ir para o login" />
        </LinksAcesso>
      </TelaAcesso>
    );
  }

  return (
    <TelaAcesso title="Aceitar convite" subtitle="Crie sua senha para entrar no ambiente.">
      <Panel
        title="Você foi convidado para"
        value={conviteFicticio.ambiente}
        detail={`${conviteFicticio.email} · ${conviteFicticio.papel} · válido até ${conviteFicticio.validoAte}`}
        testID="resumo-convite"
      />
      <FormErrorSummary messages={form.errorList.map((erro) => erro.message)} submitCount={form.submitCount} />
      <TextField
        label="Senha"
        hint={`Pelo menos ${tamanhoMinimoSenha} caracteres.`}
        value={form.values.senha}
        error={form.errors.senha}
        onChangeText={(texto) => form.setValue('senha', texto)}
        secureTextEntry
        autoComplete="new-password"
      />
      <TextField
        label="Repita a senha"
        value={form.values.confirmacao}
        error={form.errors.confirmacao}
        onChangeText={(texto) => form.setValue('confirmacao', texto)}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={aceitar}
      />
      <Button label="Aceitar convite" onPress={aceitar} />
      <LinksAcesso>
        <LinkAcesso href="/login" label="Já tenho conta" />
      </LinksAcesso>
    </TelaAcesso>
  );
}
