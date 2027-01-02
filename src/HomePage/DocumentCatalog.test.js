import { describe, expect, it } from 'vitest';
import { documentGroups, filterDocumentGroups } from './DocumentCatalog';

const routes = (groups) =>
  groups.flatMap(({ documents }) => documents.map(({ to }) => to));

describe('búsqueda de documentos en inicio', () => {
  it.each([
    ['Quiero vender mi CARRO', '/compra-venta'],
    ['préstamo', '/mutuo'],
    ['prestamo', '/mutuo'],
    ['contrato de préstamo', '/mutuo'],
    ['quiero casarme', '/matrimonio'],
    ['fundar una iglesia', '/constitucion-de-iglesia'],
    ['renovar la junta', '/certificacion-de-junta-directiva'],
  ])('encuentra el trámite al buscar %s', (query, route) => {
    expect(routes(filterDocumentGroups(documentGroups, query))).toEqual([
      route,
    ]);
  });

  it('filtra un catálogo ampliado y omite categorías sin coincidencias', () => {
    const extended = [
      ...documentGroups,
      {
        id: 'other',
        title: 'Otros trámites',
        documents: Array.from({ length: 20 }, (_, index) => ({
          title: `Documento adicional ${index + 1}`,
          to: `/documento-${index + 1}`,
        })),
      },
    ];
    expect(routes(filterDocumentGroups(extended, '')).length).toBe(25);
    const groups = filterDocumentGroups(extended, 'adicional 19');
    expect(groups.map(({ id }) => id)).toEqual(['other']);
    expect(routes(groups)).toEqual(['/documento-19']);
  });

  it('permite combinar texto y borradores sin ocultar resultados al limpiar el filtro', () => {
    const drafts = new Set(['/constitucion-de-iglesia', '/mutuo']);
    expect(routes(filterDocumentGroups(documentGroups, '', drafts))).toEqual([
      '/mutuo',
      '/constitucion-de-iglesia',
    ]);
    expect(
      routes(filterDocumentGroups(documentGroups, 'iglesia', drafts))
    ).toEqual(['/constitucion-de-iglesia']);
    expect(filterDocumentGroups(documentGroups, 'boda', drafts)).toEqual([]);
    expect(routes(filterDocumentGroups(documentGroups, 'boda'))).toEqual([
      '/matrimonio',
    ]);
  });
});
