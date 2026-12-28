import { leerCufe, leerCufes } from './cargar-cufe.model';

const A = 'a1'.repeat(48);
const B = 'b2'.repeat(48);

describe('leerCufes', () => {
  it('lee una columna de Excel, con el salto final', () => {
    expect(leerCufes(`${A}\r\n${B}\r\n`).map((c) => c.cufe)).toEqual([A, B]);
  });

  it('ignora el encabezado y las demás columnas', () => {
    const texto = `Número\tCUFE\tNIT\nFE100\t${A}\t900123456\nFE101\t${B}\t800111222`;
    expect(leerCufes(texto)).toEqual([
      { cufe: A, valido: true },
      { cufe: B, valido: true },
    ]);
  });

  it('saca el CUFE del enlace del QR de la DIAN', () => {
    const url = `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${A}`;
    expect(leerCufes(url)).toEqual([{ cufe: A, valido: true }]);
  });

  it('une los repetidos aunque cambien las mayúsculas', () => {
    expect(leerCufes(`${A}\n${A.toUpperCase()}`)).toHaveLength(1);
  });

  it('une un CUFE partido en renglones', () => {
    expect(leerCufes(`${A.slice(0, 48)}\n${A.slice(48)}`)).toEqual([{ cufe: A, valido: true }]);
  });

  it('marca el incompleto, el largo y el que no es hexadecimal', () => {
    const malos = [A.slice(1), `${A}0`, `z${A.slice(1)}`];
    expect(leerCufes(malos.join('\n'))).toEqual(malos.map((cufe) => ({ cufe, valido: false })));
  });

  it('devuelve vacío si no hay nada parecido a un CUFE', () => {
    expect(leerCufes('FE100 900123456')).toEqual([]);
  });
});

describe('leerCufe', () => {
  it('lee uno, también desde el enlace', () => {
    expect(leerCufe(`?documentkey=${A}`)).toEqual({ cufe: A, valido: true });
  });

  it('da por inválido lo irreconocible y lo que trae más de uno', () => {
    expect(leerCufe('hola')).toEqual({ cufe: 'hola', valido: false });
    expect(leerCufe(`${A} ${B}`).valido).toBe(false);
  });
});
