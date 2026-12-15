import { describe, expect, it } from 'vitest';

import { createSupabaseClient } from './client';

describe('cliente Supabase', () => {
  it('cria o cliente só com URL e chave pública, sem sessão gravada', async () => {
    const client = createSupabaseClient({ url: 'http://127.0.0.1:54321', publishableKey: 'chave-publica-ficticia' });
    expect(client.auth).toBeDefined();
    // Sem sessão persistida e sem rede: nada a devolver.
    const { data } = await client.auth.getSession();
    expect(data.session).toBeNull();
  });
});
