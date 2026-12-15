import { useState } from 'react';
import { View } from 'react-native';

import { AlertBanner, Button } from '@/components/ui';
import { spacing } from '@/theme';

/**
 * Botão de uma ação do protótipo cuja tela ainda não existe (ex.: "Conciliar contas").
 * Em vez de um link quebrado, avisa em que etapa a ação chega. Nada é gravado.
 */
export function FutureAction({ label, stage }: { label: string; stage: string }) {
  const [open, setOpen] = useState(false);

  return (
    <View style={{ gap: spacing.sm }}>
      <Button label={label} onPress={() => setOpen(true)} />
      {open ? (
        <AlertBanner
          tone="info"
          title={`"${label}" chega na ${stage}`}
          message="Esta é a interface base, com dados fictícios: a ação ainda não faz nada."
          onDismiss={() => setOpen(false)}
        />
      ) : null}
    </View>
  );
}
