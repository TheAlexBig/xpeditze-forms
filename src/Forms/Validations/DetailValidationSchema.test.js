import { describe, expect, it } from 'vitest';
import { DetailValidationSchema } from './DetailValidationSchema';

describe('car sale signing inputs', () => {
  it.each(['10:00', '00:00', '23:59'])(
    'accepts %s in 24-hour format',
    async (time) => {
      await expect(
        DetailValidationSchema.hora_firma.validate(time)
      ).resolves.toBe(time);
    }
  );

  it.each(['10', '10:60', '24:00', '10:00 AM'])('rejects %s', async (time) => {
    await expect(
      DetailValidationSchema.hora_firma.validate(time)
    ).rejects.toThrow('HH:MM');
  });

  it('preserves partial dates in the draft but requires a valid ISO date to submit', async () => {
    const { fecha_firma } = DetailValidationSchema;
    await expect(fecha_firma.validate('05/09/85')).rejects.toThrow(
      'cuatro dígitos'
    );
    await expect(fecha_firma.validate('2025-02-29')).rejects.toThrow();
    await expect(fecha_firma.validate('1985-09-05')).resolves.toBe(
      '1985-09-05'
    );
  });

  it('requires an explicit notarial answer and accepts No', async () => {
    const { identifica_vendedor } = DetailValidationSchema;
    await expect(identifica_vendedor.validate('')).rejects.toThrow(
      'Seleccione'
    );
    await expect(identifica_vendedor.validate('No')).resolves.toBe('No');
  });
});
