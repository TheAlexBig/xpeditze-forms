import { describe, expect, it } from 'vitest';
import { CAR_SALE_STEPS, getStepContent } from './CarSaleSteps';

describe('car sale capture order', () => {
  const vendorProps = { data: { nombre: 'Rosa' } };
  const personProps = { data: { nombre: 'Mario' } };
  const context = { vendorProps, personProps };

  it('opens the seller before the buyer and keeps their data distinct', () => {
    expect(CAR_SALE_STEPS).toEqual([
      'Responsables',
      'Vendedor',
      'Comprador',
      'Vehículo',
      'Firma y venta',
    ]);
    const seller = getStepContent(1, context);
    const buyer = getStepContent(2, context);
    expect(seller.key).not.toBe(buyer.key);
    expect(seller.props.personProps).toBe(vendorProps);
    expect(buyer.props.personProps).toBe(personProps);
    expect(seller.props.review).toBe(buyer.props.review);
  });

  it('uses the review action when editing a completed section', () => {
    expect(
      getStepContent(2, context, undefined, undefined, true).props.review
    ).toBe(true);
  });
});
