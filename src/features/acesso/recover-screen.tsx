import { router } from 'expo-router';
import { useState } from 'react';

import { AlertBanner, Button, FormErrorSummary, TextField, useZodForm } from '@/components/ui';

import { useEstadoDaUrl } from './estado';
import { novaSenhaSchema, recuperarSchema, tamanhoMinimoSenha } from './schemas';
import { LinkAcesso, LinksAcesso, TelaAcesso } from './tela-acesso';

const estados = ['nova-senha', 'expirado', 'invalido'] as const;

/**
 * /recover — recuperação de senha (spec seção 3, fluxo 6). Três momentos:
 * 1. pedir o link por e-mail (padrão);
 * 2. `?estado=nova-senha`: quem abriu o link do e-mail escolhe a senha nova;
 * 3. `?estado=expirado` ou `?estado=invalido`: o link não vale mais.
 */
export function RecoverScreen() {
  const estado = useEstadoDaUrl(estados);
  // "Pedir novo link" a partir de um link vencido volta ao pedido, sem trocar de tela.
  const [pedirDeNovo, setPedirDeNovo] = useState(false);

  if (estado === 'nova-senha') return <NovaSenha />;
  if ((estado === 'expirado' || estado === 'invalido') && !pedirDeNovo) {
    return <LinkSemValidade estado={estado} onPedirDeNovo={() => setPedirDeNovo(true)} />;
  }
  return <PedirLink />;
}

function PedirLink() {
  const form = useZodForm(recuperarSchema, { email: '' });
  const [enviado, setEnviado] = useState(false);
  const enviar = form.handleSubmit(() => setEnviado(true));

  return (
    <TelaAcesso title="Recuperar senha" subtitle="Informe o e-mail da sua conta. Enviaremos um link para criar uma senha nova.">
      {enviado ? (
        // Mesma resposta para qualquer e-mail: não revela quem tem conta (spec seção 3, enumeração).
        <AlertBanner
          tone="success"
          title="Verifique seu e-mail"
          message="Se houver uma conta com esse e-mail, você vai receber um link para criar uma senha nova. O link vale por pouco tempo."
        />
      ) : null}
      <FormErrorSummary messages={form.errorList.map((erro) => erro.message)} submitCount={form.submitCount} />
      <TextField
        label="E-mail"
        value={form.values.email}
        error={form.errors.email}
        onChangeText={(texto) => form.setValue('email', texto)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        inputMode="email"
        onSubmitEditing={enviar}
      />
      <Button label={enviado ? 'Enviar de novo' : 'Enviar link'} onPress={enviar} />
      <LinksAcesso>
        <LinkAcesso href="/login" label="Voltar para o login" />
      </LinksAcesso>
    </TelaAcesso>
  );
}

function NovaSenha() {
  const form = useZodForm(novaSenhaSchema, { senha: '', confirmacao: '' });
  const salvar = form.handleSubmit(() => router.replace({ pathname: '/login', params: { estado: 'senha-redefinida' } }));

  return (
    <TelaAcesso title="Criar senha nova">
      <FormErrorSummary messages={form.errorList.map((erro) => erro.message)} submitCount={form.submitCount} />
      <TextField
        label="Senha nova"
        hint={`Pelo menos ${tamanhoMinimoSenha} caracteres.`}
        value={form.values.senha}
        error={form.errors.senha}
        onChangeText={(texto) => form.setValue('senha', texto)}
        secureTextEntry
        autoComplete="new-password"
      />
      <TextField
        label="Repita a senha nova"
        value={form.values.confirmacao}
        error={form.errors.confirmacao}
        onChangeText={(texto) => form.setValue('confirmacao', texto)}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={salvar}
      />
      <Button label="Salvar senha nova" onPress={salvar} />
    </TelaAcesso>
  );
}

function LinkSemValidade({ estado, onPedirDeNovo }: { estado: 'expirado' | 'invalido'; onPedirDeNovo: () => void }) {
  return (
    <TelaAcesso title="Recuperar senha">
      {estado === 'expirado' ? (
        <AlertBanner tone="warning" title="Link expirado" message="Este link de recuperação venceu. Peça um novo link." />
      ) : (
        <AlertBanner
          tone="error"
          title="Link inválido"
          message="Este link de recuperação não vale mais: ele já foi usado ou está incompleto. Peça um novo link."
        />
      )}
      <Button label="Pedir novo link" onPress={onPedirDeNovo} />
      <LinksAcesso>
        <LinkAcesso href="/login" label="Voltar para o login" />
      </LinksAcesso>
    </TelaAcesso>
  );
}
