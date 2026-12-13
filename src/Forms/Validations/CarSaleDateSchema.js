import * as Yup from 'yup';
import { formatDate, parseDisplayDate } from '../../Functions/DateFormat';

export const carSaleDateSchema = Yup.string()
  .required('Campo requerido')
  .test(
    'valid-date',
    'Ingrese una fecha válida con el año de cuatro dígitos',
    (value) =>
      !value ||
      (parseDisplayDate(formatDate(value)) === value &&
        value >= '1900-01-01' &&
        value <= '2030-12-31')
  );
