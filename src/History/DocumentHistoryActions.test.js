import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import DocumentHistoryActions from './DocumentHistoryActions';

describe('document history actions', () => {
  it.each([undefined, {}, { agent: {} }])(
    'only disables draft reuse if a history row has no draft (%j)',
    (draft) => {
      const markup = renderToStaticMarkup(
        <DocumentHistoryActions item={{ draft }} />
      );
      const buttons = [
        ...markup.matchAll(
          /<button\b([^>]*)>(Usar como base|Word|PDF)<\/button>/g
        ),
      ];

      expect(buttons.map((button) => button[2])).toEqual([
        'Usar como base',
        'Word',
        'PDF',
      ]);
      expect(buttons.map((button) => /\bdisabled=""/.test(button[1]))).toEqual([
        !draft || !Object.keys(draft).length,
        false,
        false,
      ]);
    }
  );
});
