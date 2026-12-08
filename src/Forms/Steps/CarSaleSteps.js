import AgentSection from '../Sections/AgentSection';
import PersonSection from '../Sections/PersonSection';
import CarSection from '../Sections/CarSection';
import DetailSection from '../Sections/DetailSection';

export const CAR_SALE_STEPS = [
  'Responsables',
  'Vendedor',
  'Comprador',
  'Vehículo',
  'Firma y venta',
];

export function getStepContent(
  step,
  { agentProps, personProps, carProps, vendorProps, detailProps },
  click,
  back,
  returnToReview
) {
  switch (CAR_SALE_STEPS[step]) {
    case 'Responsables':
      return (
        <AgentSection
          agentProps={agentProps}
          click={click}
          nextLabel={returnToReview ? 'Volver a la revisión' : 'Continuar'}
          title="Preparación y autorización"
        />
      );
    case 'Vendedor':
      return (
        <PersonSection
          key="seller"
          personProps={vendorProps}
          click={click}
          back={back}
          review={returnToReview}
          title="Datos del vendedor"
        />
      );
    case 'Comprador':
      return (
        <PersonSection
          key="buyer"
          personProps={personProps}
          click={click}
          back={back}
          review={returnToReview}
          title="Datos del comprador"
        />
      );
    case 'Vehículo':
      return (
        <CarSection
          carProps={carProps}
          click={click}
          back={back}
          review={returnToReview}
          title="Datos del vehículo"
        />
      );
    case 'Firma y venta':
      return (
        <DetailSection
          detailProps={detailProps}
          click={click}
          back={back}
          title="Firma y condiciones de venta"
        />
      );
    default:
      throw new Error('Unknown step');
  }
}
