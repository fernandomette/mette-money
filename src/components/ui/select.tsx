import { useEffect, useId, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { minTouchTarget, radius, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useFocusRing } from './use-focus-ring';

export type SelectOption<T extends string> = { value: T; label: string };

export type SelectProps<T extends string> = {
  label: string;
  options: readonly SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
};

/**
 * Seleção de uma opção. Funciona igual no celular e na web: o botão mostra a escolha atual
 * e, ao ser acionado, abre a lista logo abaixo. Cada opção é um "radio" (o leitor de tela
 * anuncia "selecionado" / "não selecionado") e a escolhida tem um ✓, não só a cor.
 * Pelo teclado: Enter abre, Tab percorre, Enter/espaço escolhe e Esc fecha; ao fechar,
 * o foco volta para o botão.
 */
export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder = 'Selecionar',
  error,
  disabled = false,
}: SelectProps<T>) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const trigger = useFocusRing();
  const triggerRef = useRef<ComponentRef<typeof Pressable>>(null);
  const errorId = useId();
  const selected = options.find((option) => option.value === value);

  // Fecha a lista e devolve o foco ao botão, para o teclado não "se perder" na página.
  // O foco é devolvido depois que a tela atualiza (useEffect): pedir na hora, enquanto a
  // opção focada ainda está saindo da tela, às vezes era ignorado pelo navegador.
  const refocusTrigger = useRef(false);
  const close = () => {
    refocusTrigger.current = true;
    setOpen(false);
  };
  useEffect(() => {
    if (!open && refocusTrigger.current) {
      refocusTrigger.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Pressable
        ref={triggerRef}
        role="button"
        aria-label={`${label}: ${selected?.label ?? placeholder}`}
        aria-expanded={open}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => setOpen((current) => !current)}
        // Esc com a lista aberta e o foco ainda no botão (logo depois de abrir) também fecha.
        onKeyDown={(event) => {
          if (open && event.nativeEvent.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
          }
        }}
        {...trigger.focusHandlers}
        style={[
          styles.trigger,
          {
            backgroundColor: disabled ? colors.surfaceMuted : colors.surface,
            borderColor: error ? colors.error : colors.borderStrong,
            borderWidth: error ? 2 : 1,
          },
          trigger.focusStyle,
        ]}>
        <Text style={[styles.value, { color: selected ? colors.text : colors.textSecondary }]}>
          {selected?.label ?? placeholder}
        </Text>
        <Text style={[styles.value, { color: colors.textSecondary }]}>{open ? '▴' : '▾'}</Text>
      </Pressable>

      {open && (
        <View
          role="radiogroup"
          aria-label={label}
          // O Esc sobe da opção focada até o grupo (na web) e fecha a lista.
          onKeyDown={(event) => {
            if (event.nativeEvent.key === 'Escape') {
              event.preventDefault();
              close();
            }
          }}
          style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.borderStrong }]}>
          {options.map((option) => (
            <SelectOptionRow
              key={option.value}
              label={option.label}
              selected={option.value === value}
              onPress={() => {
                onChange(option.value);
                close();
              }}
            />
          ))}
        </View>
      )}

      {/* Região viva sempre montada (mesmo vazia): leitores de tela anunciam melhor
          quando o texto muda dentro dela do que quando ela já nasce com conteúdo. */}
      <View aria-live="polite">
        {error ? (
          <Text id={errorId} style={[styles.label, { color: colors.error }]}>
            Erro: {error}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function SelectOptionRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const { focusStyle, focusHandlers } = useFocusRing();

  return (
    <Pressable
      role="radio"
      aria-label={label}
      aria-checked={selected}
      onPress={onPress}
      // Na web, o react-native-web só trata o espaço em role="button"; num radio o espaço
      // também deve marcar a opção (padrão WAI-ARIA). O Enter já funciona sozinho.
      onKeyDown={(event) => {
        if (event.nativeEvent.key === ' ') {
          event.preventDefault();
          onPress();
        }
      }}
      {...focusHandlers}
      style={[
        styles.option,
        { backgroundColor: selected ? colors.surfaceSelected : colors.surface },
        focusStyle,
      ]}>
      <Text style={[styles.check, { color: colors.action }]}>{selected ? '✓' : ''}</Text>
      <Text style={[styles.value, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: textStyles.small,
  trigger: {
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  value: textStyles.body,
  list: { borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  option: {
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  check: { ...textStyles.bodyStrong, width: spacing.lg },
});
