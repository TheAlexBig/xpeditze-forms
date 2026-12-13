import { describe, expect, it } from 'vitest';
import * as Yup from 'yup';
import { CarValidationSchema } from './CarValidationSchema';

const classSchema = Yup.object().shape({ clase: CarValidationSchema.clase });
const tractionSchema = Yup.object().shape({
  clase: CarValidationSchema.clase,
  traccion: CarValidationSchema.traccion,
  ejes: CarValidationSchema.ejes,
});

describe('vehicle class validation', () => {
  it.each([
    'Automóvil',
    'Camión liviano',
    'Camión pesado',
    'Motocicleta',
    'Pick up',
  ])('accepts the supported class %s', async (vehicleClass) => {
    await expect(
      classSchema.validate({ clase: vehicleClass })
    ).resolves.toEqual({ clase: vehicleClass });
  });

  it('rejects a class that is not available in the selector', async () => {
    await expect(classSchema.validate({ clase: 'Autobús' })).rejects.toThrow(
      'Seleccione una clase admitida'
    );
  });

  it('allows heavy truck traction and axles to be omitted', async () => {
    const vehicle = { clase: 'Camión pesado', traccion: '', ejes: '' };
    await expect(tractionSchema.validate(vehicle)).resolves.toEqual(vehicle);
  });

  it('distinguishes a positive axle count from a traction pattern', async () => {
    const vehicle = { clase: 'Camión pesado', traccion: '6x4', ejes: '3' };
    await expect(tractionSchema.validate(vehicle)).resolves.toEqual(vehicle);
    await expect(
      tractionSchema.validate({ ...vehicle, ejes: '6x4' })
    ).rejects.toThrow('número entero');
    await expect(
      tractionSchema.validate({ ...vehicle, traccion: '3' })
    ).rejects.toThrow('formato');
  });

  it('accepts the registered number or exactly the no-record marker', async () => {
    const vin = CarValidationSchema.num_vin;
    await expect(vin.validate('AB12')).resolves.toBe('AB12');
    await expect(vin.validate('N/T')).resolves.toBe('N/T');
    await expect(vin.validate('X N/T')).rejects.toThrow();
  });

  it('keeps traction optional for an automobile', async () => {
    await expect(
      tractionSchema.validate({ clase: 'Automóvil', traccion: '' })
    ).resolves.toEqual({ clase: 'Automóvil', traccion: '' });
  });
});
