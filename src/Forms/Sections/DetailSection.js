import React from 'react';

import { workflowButtons } from '../FormButtons';
import DetailStructure from '../Structure/DetailStructure';

const DetailSection = ({
  detailProps = {
    data: {},
    save: () => {},
  },
  click = () => {},
  back = () => {},
  title = '',
  review = true,
}) => {
  const saveAndContinue = (submittedValues) => {
    detailProps.save(submittedValues);
    click();
  };

  return (
    <DetailStructure
      data={detailProps.data}
      onDraftChange={detailProps.onDraftChange}
      hasEdits={detailProps.hasEdits}
      draftField={detailProps.draftField}
      title={title}
      buttons={workflowButtons(back, review)}
      submitAction={saveAndContinue}
    />
  );
};

export default DetailSection;
