/**
 * Vitrine dos componentes base (card #10), em /componentes.
 * Serve para revisar visual e acessibilidade enquanto as telas reais não existem.
 * Só dados fictícios. Sai junto com o template no card #19 (ou fica restrita ao desenvolvimento).
 */
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';

import {
  AlertBanner,
  Button,
  ConfirmDialog,
  FormErrorSummary,
  CurrencyField,
  ListItem,
  Panel,
  SectionHeader,
  Select,
  StatusBadge,
  TextField,
  useZodForm,
} from '@/components/ui';
import {
  currencies,
  currencyCodes,
  formatMoney,
  parseMoney,
  parseMoneyErrorMessages,
  toMinorUnitsString,
  type CurrencyCode,
  type Money,
} from '@/domain/money';
import { maxContentWidth, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

const kinds = [
  { value: 'familiar', label: 'Familiar' },
  { value: 'empresarial', label: 'Empresarial / MEI' },
] as const;

type Kind = (typeof kinds)[number]['value'];

// Exemplo de schema de formulário. O valor passa pelo caminho oficial do dinheiro (card #11):
// `parseMoney` lê o texto no padrão brasileiro e devolve `Money` em centavos exatos (`bigint`).
const expenseSchema = z.object({
  descricao: z.string().trim().min(1, 'Informe a descrição.'),
  valor: z.string().transform((text, ctx) => {
    const parsed = parseMoney(text, 'BRL');
    if (parsed.ok) return parsed.value;
    ctx.addIssue({ code: 'custom', message: parseMoneyErrorMessages[parsed.error] });
    return z.NEVER;
  }),
});
const currencyOptions = currencyCodes.map((code) => ({
  value: code,
  label: `${currencies[code].name} (${currencies[code].symbol})`,
}));

export default function ComponentsShowcase() {
  const colors = useThemeColors();
  const [email, setEmail] = useState('');
  const [kind, setKind] = useState<Kind | null>(null);
  const [lastAction, setLastAction] = useState('nenhuma');
  const expense = useZodForm(expenseSchema, { descricao: '', valor: '' });
  const [saved, setSaved] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(true);
  const [currency, setCurrency] = useState<CurrencyCode>('BRL');
  const [amount, setAmount] = useState<Money | null>(null);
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
          <Select label="Tipo de ambiente" options={kinds} value={kind} onChange={setKind} />
        </View>

        <SectionHeader title="Dinheiro" />
        <View style={styles.stack}>
          <Select
            label="Moeda"
            options={currencyOptions}
            value={currency}
            onChange={(next) => {
              // Trocar a moeda limpa o valor: 100 reais não viram 100 dólares.
              setCurrency(next);
              setAmount(null);
            }}
          />
          <CurrencyField
            label="Valor"
            currency={currency}
            value={amount}
            onChange={setAmount}
            allowNegative
            hint="Digite só números; os dois últimos são os centavos. Use - para negativo."
          />
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Guardado como: {amount === null ? 'vazio' : `${amount.amount.toString()} centavos (${amount.currency})`}
          </Text>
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

        <SectionHeader title="Alertas" />
        <View style={styles.stack}>
          {infoOpen ? (
            <AlertBanner
              tone="info"
              title="Conciliação pendente"
              message="3 lançamentos do cartão aguardam revisão."
              onDismiss={() => setInfoOpen(false)}
            />
          ) : null}
          <AlertBanner tone="success" title="Fatura paga" message="Cartão Azul, dezembro." />
          <AlertBanner tone="warning" title="Conta vence amanhã" message="Energia, R$ 180,00." />
          <AlertBanner tone="error" title="Não foi possível salvar" message="Tente de novo em instantes." />
        </View>

        <SectionHeader title="Formulário com validação" />
        <View style={styles.stack}>
          <TextField
            label="Descrição"
            value={expense.values.descricao}
            error={expense.errors.descricao}
            onChangeText={(text) => expense.setValue('descricao', text)}
          />
          <TextField
            label="Valor (R$)"
            value={expense.values.valor}
            error={expense.errors.valor}
            hint="Exemplo: 1.234,56"
            keyboardType="decimal-pad"
            onChangeText={(text) => expense.setValue('valor', text)}
          />
          <FormErrorSummary
            messages={expense.errorList.map((error) => error.message)}
            submitCount={expense.submitCount}
          />
          {saved ? <AlertBanner tone="success" title="Lançamento salvo" message={saved} /> : null}
          <View style={styles.row}>
            <Button
              label="Salvar despesa"
              onPress={expense.handleSubmit((data) => {
                setSaved(`${data.descricao}: ${formatMoney(data.valor)} (${toMinorUnitsString(data.valor)} centavos).`);
                expense.reset();
              })}
            />
          </View>
        </View>

        <SectionHeader title="Confirmação" />
        <View style={styles.row}>
          <Button label="Excluir lançamento" variant="danger" onPress={() => setConfirmOpen(true)} />
        </View>
        <ConfirmDialog
          visible={confirmOpen}
          title="Excluir o lançamento Energia?"
          message="O lançamento sai de dezembro. Isso não pode ser desfeito."
          confirmLabel="Excluir"
          onConfirm={() => {
            setConfirmOpen(false);
            setLastAction('Excluir lançamento (confirmado)');
          }}
          onCancel={() => {
            setConfirmOpen(false);
            setLastAction('Excluir lançamento (cancelado)');
          }}
        />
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
