import { router } from 'expo-router';
import { useState } from 'react';

import { AlertBanner, Button, FormErrorSummary, TextField, useZodForm } from '@/components/ui';

import { emailCredenciaisInvalidas, emailInativo } from './dados-ficticios';
import { useEstadoDaUrl } from './estado';
import { loginSchema } from './schemas';
import { LinkAcesso, LinksAcesso, TelaAcesso } from './tela-acesso';

const estados = ['inativo', 'credenciais-invalidas', 'sessao-expirada', 'senha-redefinida'] as const;
type EstadoLogin = (typeof estados)[number];

/**
 * /login — "Entrar" (spec 10.1). Etapa 01: só fluxo visual, sem autenticação.
 * Qualquer e-mail válido segue para a verificação de dispositivo, exceto os fictícios
 * de `dados-ficticios.ts`, que mostram os estados "inativo" e "credenciais inválidas".
 */
export function LoginScreen() {
  const estadoDaUrl = useEstadoDaUrl(estados);
  const [estadoDoEnvio, setEstadoDoEnvio] = useState<EstadoLogin>();
  const estado = estadoDoEnvio ?? estadoDaUrl;
  const form = useZodForm(loginSchema, { email: '', senha: '' });

  const entrar = form.handleSubmit(({ email }) => {
    setEstadoDoEnvio(undefined);
    if (email === emailInativo) return setEstadoDoEnvio('inativo');
    if (email === emailCredenciaisInvalidas) return setEstadoDoEnvio('credenciais-invalidas');
    router.push('/verify');
  });

  return (
    <TelaAcesso title="Entrar">
      <AvisoLogin estado={estado} />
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
      />
      <TextField
        label="Senha"
        value={form.values.senha}
        error={form.errors.senha}
        onChangeText={(texto) => form.setValue('senha', texto)}
        secureTextEntry
        autoComplete="current-password"
        onSubmitEditing={entrar}
      />
      <Button label="Entrar" onPress={entrar} />
      <LinksAcesso>
        <LinkAcesso href="/recover" label="Esqueci minha senha" />
        <LinkAcesso href="/invite" label="Tenho um convite" />
      </LinksAcesso>
    </TelaAcesso>
  );
}

function AvisoLogin({ estado }: { estado: EstadoLogin | undefined }) {
  switch (estado) {
    case 'inativo':
      return (
        <AlertBanner
          tone="error"
          title="Acesso temporariamente bloqueado"
          message="Entre em contato com a administração para solicitar reativação."
        />
      );
    case 'credenciais-invalidas':
      // Mensagem única para e-mail ou senha: não revela qual dos dois está errado.
      return <AlertBanner tone="error" title="E-mail ou senha incorretos" message="Confira os dados e tente de novo." />;
    case 'sessao-expirada':
      return <AlertBanner tone="warning" title="Sua sessão expirou" message="Entre novamente para continuar." />;
    case 'senha-redefinida':
      return <AlertBanner tone="success" title="Senha redefinida" message="Entre com a nova senha." />;
    case undefined:
      return null;
  }
}
