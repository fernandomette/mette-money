/**
 * Cliente Supabase do app (card #18).
 *
 * ÚNICO lugar de `src/` que pode importar `@supabase/supabase-js` (o ESLint barra nos outros).
 * Recebe só a configuração pública (`SupabasePublicConfig`: URL + publishable key), que já passou
 * pela recusa de chaves privilegiadas em `config.ts`. A publishable key não é segredo: quem
 * protege os dados é o RLS no banco (spec seção 3).
 *
 * Etapa 01: o cliente existe e é testado, mas nenhuma tela o usa ainda (não há tabelas). Os
 * adaptadores Supabase de sessão e backend entram na Etapa 02, junto com o login real.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { SupabasePublicConfig } from '../config';

export function createSupabaseClient(config: SupabasePublicConfig): SupabaseClient {
  return createClient(config.url, config.publishableKey, {
    auth: {
      // Onde guardar a sessão (cookie HttpOnly na web, armazenamento seguro no nativo) é decisão
      // da Etapa 02. Até lá, nada de sessão gravada no navegador.
      persistSession: false,
      autoRefreshToken: false,
      // Não ler tokens da URL (spec seção 3: tokens nunca na URL).
      detectSessionInUrl: false,
    },
  });
}
