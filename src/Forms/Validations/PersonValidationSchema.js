import * as Yup from 'yup';
import { carSaleDateSchema } from './CarSaleDateSchema';

export const PersonValidationSchema = {
  nombre: Yup.string()
    .required('Campo requerido')
    .matches(
      /^(\s*[a-zA-ZÀ-ÿ\u00f1\u00d1]*)+$/,
      'Solo se aceptan letras en este campo'
    ),
  apellido: Yup.string()
    .required('Campo requerido')
    .matches(
      /^(\s*[a-zA-ZÀ-ÿ\u00f1\u00d1]*)+$/,
      'Solo se aceptan letras en este campo'
    ),
  departamento: Yup.string().required('Campo requerido'),
  municipio: Yup.string().required('Campo requerido'),
  domicilio: Yup.string().required('Campo requerido'),
  fecha_nacimiento: carSaleDateSchema,
  documento: Yup.string()
    .required('Campo requerido')
    .matches(/^\d{8}-\d$/, 'Ingrese un DUI con formato 00000000-0'),
  genero: Yup.string().required('Campo requerido'),
  oficio: Yup.string().required('Campo requerido'),
};
