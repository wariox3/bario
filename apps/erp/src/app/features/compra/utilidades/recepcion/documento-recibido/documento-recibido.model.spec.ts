import { esArchivoCargado, type DocumentoRecibidoEntrada } from './documento-recibido.model';

const entrada = (parcial: Partial<DocumentoRecibidoEntrada>): DocumentoRecibidoEntrada => ({
  id: 39,
  origen: 'carga',
  remitente: '',
  asunto: 'z09018659650082600000025.zip',
  recibido_en: '2026-12-21T13:13:49-05:00',
  ...parcial,
});

describe('esArchivoCargado', () => {
  it('reconoce el ZIP o el XML que se subió a mano', () => {
    expect(esArchivoCargado(entrada({}))).toBe(true);
    expect(esArchivoCargado(entrada({ asunto: 'FE441.XML' }))).toBe(true);
  });

  it('una carga sin archivo no lo es', () => {
    expect(esArchivoCargado(entrada({ asunto: '' }))).toBe(false);
    expect(esArchivoCargado(entrada({ asunto: 'Carga por CUFE' }))).toBe(false);
  });

  it('un correo no lo es, aunque el asunto nombre un archivo', () => {
    expect(esArchivoCargado(entrada({ origen: 'correo', asunto: 'factura.zip' }))).toBe(false);
  });
});
