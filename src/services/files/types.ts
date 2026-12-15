/**
 * Contrato do adaptador de arquivos (card #18; spec seção 2: "adaptadores web/native para
 * download e upload").
 *
 * Usos futuros: exportar o backup XLSX (download) e restaurar/importar (upload), na Etapa 08.
 * Nada é guardado no aparelho além do arquivo que a própria pessoa baixou.
 */

export type DownloadRequest = {
  /** Nome sugerido. É saneado (sem barras nem caracteres de controle) antes de usar. */
  readonly fileName: string;
  readonly mimeType: string;
  readonly content: Blob | string;
};

export type PickFileOptions = {
  /** Tipos aceitos, ex.: ['.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']. */
  readonly accept?: readonly string[];
  /** Tamanho máximo em bytes; acima disso, `AppError('validation')`. */
  readonly maxBytes?: number;
};

export type PickedFile = {
  readonly name: string;
  readonly mimeType: string;
  readonly size: number;
  readBytes(): Promise<ArrayBuffer>;
};

export interface FileAdapter {
  /** `false` onde ainda não há implementação (app nativo, fase futura). */
  readonly supported: boolean;
  download(request: DownloadRequest): Promise<void>;
  /** Abre o seletor de arquivo. `null` se a pessoa cancelar. */
  pickFile(options?: PickFileOptions): Promise<PickedFile | null>;
}
