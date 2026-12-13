import React from 'react';
import { workflowButtons } from '../FormButtons';
import PersonStructure from '../Structure/PersonStructure';

const PersonSection = ({
  personProps = {
    data: {},
    save: () => {},
  },
  click = () => {},
  back = () => {},
  title = '',
  review = false,
}) => {
  const saveAndContinue = async (submittedValues) => {
    const saved = await personProps.save(submittedValues);
    if (saved !== false) {
      click();
    }
  };

  return (
    <PersonStructure
      data={personProps.data}
      onDraftChange={personProps.onDraftChange}
      hasEdits={personProps.hasEdits}
      draftField={personProps.draftField}
      error={personProps.error}
      people={personProps.people}
      occupations={personProps.occupations}
      excludedDui={personProps.excludedDui}
      title={title}
      buttons={workflowButtons(back, review)}
      submitAction={saveAndContinue}
    />
  );
};

export default PersonSection;
