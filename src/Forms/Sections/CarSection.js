import React from 'react';
import { workflowButtons } from '../FormButtons';

import CarStructure from '../Structure/CarStructure';

const CarSection = ({
  carProps = {
    data: {},
    save: () => {},
  },
  click = () => {},
  back = () => {},
  title = '',
  review = false,
}) => {
  const saveAndContinue = async (submittedValues) => {
    const saved = await carProps.save(submittedValues);
    if (saved !== false) {
      click();
    }
  };

  return (
    <CarStructure
      data={carProps.data}
      onDraftChange={carProps.onDraftChange}
      hasEdits={carProps.hasEdits}
      draftField={carProps.draftField}
      error={carProps.error}
      options={carProps.options}
      title={title}
      buttons={workflowButtons(back, review)}
      submitAction={saveAndContinue}
    />
  );
};

export default CarSection;
