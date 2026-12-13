import * as Yup from 'yup';
import { carSaleDateSchema } from './CarSaleDateSchema';

export const DetailValidationSchema = {
  precio: Yup.number()
    .required('Campo requerido')
    .positive('Solo se permiten números positivos'),
  departamento: Yup.string().required('Campo requerido'),
  municipio: Yup.string().required('Campo requerido'),
  domicilio: Yup.string().required('Campo requerido'),
  fecha_firma: carSaleDateSchema,
  hora_firma: Yup.string()
    .required('Campo requerido')
    .matches(
      /^([01]\d|2[0-3]):[0-5]\d$/,
      'Ingrese la hora como HH:MM, de 00:00 a 23:59'
    ),
  identifica_vendedor: Yup.string()
    .oneOf(['Sí', 'No'], 'Seleccione Sí o No')
    .required('Seleccione Sí o No'),
  identifica_comprador: Yup.string()
    .oneOf(['Sí', 'No'], 'Seleccione Sí o No')
    .required('Seleccione Sí o No'),
  calidad_de: Yup.string().required('Campo requerido'),
};
