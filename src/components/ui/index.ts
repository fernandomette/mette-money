/**
 * Componentes base do Mette Money (card #10). Importe daqui: `import { Button } from '@/components/ui'`.
 * Todos usam só os tokens de `@/theme`, têm alvo de toque >= 44px, foco visível e rótulos
 * para leitor de tela.
 */
export { Button, type ButtonProps, type ButtonVariant } from './button';
export { CurrencyField, type CurrencyFieldProps } from './currency-field';
export { ListItem, type ListItemProps } from './list-item';
export { Panel, type PanelProps } from './panel';
export { SectionHeader, type SectionHeaderProps } from './section-header';
export { Select, type SelectOption, type SelectProps } from './select';
export { StatusBadge, type StatusBadgeProps, type StatusTone } from './status-badge';
export { TextField, type TextFieldProps } from './text-field';
// Card #13: estados de tela.
export {
  ScreenState,
  screenStateDefaults,
  type ScreenStateAction,
  type ScreenStateKind,
  type ScreenStateProps,
} from './screen-state';
export {
  resolveScreenStatus,
  ScreenStateGate,
  type ScreenStateGateProps,
  type ScreenStatus,
} from './screen-state-gate';
// Card #12: formulários, confirmação e alertas.
export { AlertBanner, type AlertBannerProps, type AlertTone } from './alert-banner';
export { ConfirmDialog, type ConfirmDialogProps } from './confirm-dialog';
export { FormErrorSummary, type FormErrorSummaryProps } from './form-error-summary';
export { useZodForm, type FormError, type ZodForm } from './use-zod-form';
