/**
 * Entry point del diccionario. Separado de `index.ts` a propósito: `provideI18n`
 * recibe un objeto estático, así que cada `app.es.ts` importa esto de forma
 * eager. Si viviera en el barrel principal arrastraría los componentes al bundle
 * inicial.
 */
export type { FichaDocumentoDict, FichaDocumentoTranslationsHost } from './lib/i18n';
export { fichaDocumentoEs, fichaDocumentoEn } from './lib/i18n';
export type { FormularioDocumentoDict, FormularioDocumentoTranslationsHost } from './lib/i18n';
export { formularioDocumentoEs, formularioDocumentoEn } from './lib/i18n';
