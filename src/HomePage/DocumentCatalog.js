import { readCarSaleDraft } from '../Forms/CarSaleDraftStorage';
import { churchWorkflows } from '../Forms/ChurchDraftStorage';
import {
  clearMarriageDraft,
  readMarriageDraft,
} from '../Forms/MarriageDraftStorage';
import { clearMutualDraft, readMutualDraft } from '../Forms/MutualDraftStorage';

const churchDocument = ({ title, to, storage }, searchTerms) => ({
  title,
  to,
  searchTerms,
  readDraft: storage.read,
  clearDraft: storage.clear,
});

export const documentGroups = [
  {
    id: 'contracts',
    title: 'Contratos y préstamos',
    documents: [
      {
        title: 'Compraventa de vehículos',
        to: '/compra-venta',
        searchTerms:
          'contrato contratos comprar vender venta carro auto automóvil camión moto motocicleta traspaso usado',
        readDraft: readCarSaleDraft,
      },
      {
        title: 'Préstamo (mutuo)',
        to: '/mutuo',
        searchTerms:
          'contrato contratos préstamos prestar prestado dinero deuda deudor acreedor cuotas crédito',
        readDraft: readMutualDraft,
        clearDraft: clearMutualDraft,
      },
    ],
  },
  {
    id: 'family',
    title: 'Matrimonio y familia',
    documents: [
      {
        title: 'Matrimonio',
        to: '/matrimonio',
        searchTerms:
          'boda casamiento casarme casarnos casarse casar casados civil acta prematrimonial',
        readDraft: readMarriageDraft,
        clearDraft: clearMarriageDraft,
      },
    ],
  },
  {
    id: 'churches',
    title: 'Iglesias',
    documents: [
      churchDocument(
        churchWorkflows.FOUNDATION,
        'crear constituir fundar nueva iglesia iglesias estatutos personería personalidad jurídica'
      ),
      churchDocument(
        churchWorkflows.ELECTION,
        'iglesia iglesias elegir renovar elección inscripción directivos credencial nómina miembros'
      ),
    ],
  },
];

const commonWords = new Set([
  'a',
  'al',
  'como',
  'con',
  'de',
  'del',
  'el',
  'en',
  'hacer',
  'la',
  'las',
  'los',
  'mi',
  'necesito',
  'para',
  'quiero',
  'sacar',
  'se',
  'su',
  'un',
  'una',
  'y',
]);

const normalize = (value) =>
  value
    .toLocaleLowerCase('es-SV')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const queryTerms = (query) => {
  const words = normalize(query).split(' ').filter(Boolean);
  const meaningful = words.filter((word) => !commonWords.has(word));
  return meaningful.length ? meaningful : words;
};

export function filterDocumentGroups(groups, query, draftRoutes = null) {
  const terms = queryTerms(query);
  return groups.flatMap((group) => {
    const categoryMatches =
      terms.join(' ') === queryTerms(group.title).join(' ');
    const documents = group.documents.filter((document) => {
      if (draftRoutes && !draftRoutes.has(document.to)) return false;
      const index = normalize(
        `${document.title} ${document.searchTerms || ''}`
      );
      return categoryMatches || terms.every((term) => index.includes(term));
    });
    return documents.length ? [{ ...group, documents }] : [];
  });
}
