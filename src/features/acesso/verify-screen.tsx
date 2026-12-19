import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AlertBanner, Button, FormErrorSummary, TextField, useZodForm } from '@/components/ui';

import { codigoExpirado, codigoInvalido, emailMascarado, esperaReenvioSegundos } from './dados-ficticios';
import { useEstadoDaUrl } from './estado';
import { verificarSchema } from './schemas';
import { LinkAcesso, LinksAcesso, TelaAcesso } from './tela-acesso';

const estados = ['expirado', 'invalido'] as const;
type Aviso = (typeof estados)[number] | 'reenviado';

/**
 * /verify — "Novo dispositivo" (spec 10.1 e seção 3, fluxo 4): código enviado ao e-mail
 * verificado e nome do dispositivo. Etapa 01: só visual. Qualquer código de 6 números passa,
 * exceto os fictícios de `dados-ficticios.ts` (incorreto e expirado).
 */
export function VerifyScreen() {
  const estadoDaUrl = useEstadoDaUrl(estados);
  const [avisoDoEnvio, setAvisoDoEnvio] = useState<Aviso | null>(null);
  const aviso = avisoDoEnvio ?? estadoDaUrl;
  const [espera, setEspera] = useState(0);
  const colors = useThemeColors();
  const form = useZodForm(verificarSchema, { codigo: '', dispositivo: 'Meu celular' });

  // Contagem regressiva do "Reenviar código" (spec: proteger contra abuso de envio).
  useEffect(() => {
    if (espera <= 0) return;
    const timer = setTimeout(() => setEspera((segundos) => segundos - 1), 1000);
    return () => clearTimeout(timer);
  }, [espera]);

  const validar = form.handleSubmit(({ codigo }) => {
    if (codigo === codigoInvalido) return setAvisoDoEnvio('invalido');
    if (codigo === codigoExpirado) return setAvisoDoEnvio('expirado');
    // /workspaces decide a entrada: aguardar convite, entrar direto ou escolher o ambiente.
    router.replace('/workspaces');
  });

  function reenviar() {
    setAvisoDoEnvio('reenviado');
    setEspera(esperaReenvioSegundos);
  }

  return (
    <TelaAcesso title="Novo dispositivo" subtitle={`Enviamos um código ao seu e-mail verificado (${emailMascarado}).`}>
      <AvisoVerificacao aviso={aviso} />
      <FormErrorSummary messages={form.errorList.map((erro) => erro.message)} submitCount={form.submitCount} />
      <TextField
        label="Código de segurança"
        hint="6 números, enviados por e-mail."
        value={form.values.codigo}
        error={form.errors.codigo}
        onChangeText={(texto) => form.setValue('codigo', texto)}
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
      />
      <TextField
        label="Nome do dispositivo"
        hint="Ajuda a reconhecer este acesso na lista de dispositivos."
        value={form.values.dispositivo}
        error={form.errors.dispositivo}
        onChangeText={(texto) => form.setValue('dispositivo', texto)}
        onSubmitEditing={validar}
      />
      <Button label="Validar acesso" onPress={validar} />
      <Button
        variant="secondary"
        label="Reenviar código"
        disabled={espera > 0}
        onPress={reenviar}
      />
      {/* Fora de região viva: o leitor de tela não anuncia cada segundo. */}
      {espera > 0 ? (
        <Text style={[textStyles.small, { color: colors.textSecondary }]}>Você pode pedir outro código em {espera} s.</Text>
      ) : null}
      <LinksAcesso>
        <LinkAcesso href="/login" label="Voltar" />
      </LinksAcesso>
    </TelaAcesso>
  );
}

function AvisoVerificacao({ aviso }: { aviso: Aviso | null | undefined }) {
  switch (aviso) {
    case 'invalido':
      return <AlertBanner tone="error" title="Código incorreto" message="Confira o código no e-mail e tente de novo." />;
    case 'expirado':
      return <AlertBanner tone="warning" title="Código expirado" message="Este código venceu. Toque em Reenviar código." />;
    case 'reenviado':
      return <AlertBanner tone="success" title="Código reenviado" message={`Enviamos um código novo para ${emailMascarado}.`} />;
    default:
      return null;
  }
}
