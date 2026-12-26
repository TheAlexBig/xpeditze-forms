import { describe, expect, it } from 'vitest';
import { number } from 'yup';
import './SpanishValidationMessages';

describe('mensajes de validación numérica', () => {
  it('muestra en español el error de tipo, entero y número positivo', () => {
    const schema = number().integer().positive();
    expect(() => schema.validateSync('texto')).toThrow(
      'Ingrese un número válido'
    );
    expect(() => schema.validateSync(1.5)).toThrow('Ingrese un número entero');
    expect(() => schema.validateSync(0)).toThrow('Debe ser mayor que 0');
  });
});
