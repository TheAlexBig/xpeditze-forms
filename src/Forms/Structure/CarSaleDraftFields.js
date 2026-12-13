import { useLayoutEffect, useRef } from 'react';
import { useFormikContext } from 'formik';

export default function CarSaleDraftFields({ onChange, field, hasEdits }) {
  const { values, dirty } = useFormikContext();
  const restored = useRef(hasEdits);

  useLayoutEffect(() => {
    onChange?.(field, dirty || restored.current ? values : null);
  }, [dirty, field, onChange, values]);

  return null;
}
