/** Lê `?estado=` da URL e só aceita os valores previstos pela tela (o resto é ignorado). Função pura. */
export function lerEstado<T extends string>(valor: string | string[] | undefined, permitidos: readonly T[]): T | undefined {
  const primeiro = Array.isArray(valor) ? valor[0] : valor;
  return permitidos.find((permitido) => permitido === primeiro);
}
