import * as Yup from 'yup';

const registrationNumber = Yup.string()
  .required('Campo requerido')
  .matches(
    /^(?:[A-Z0-9]+|N\/T)$/,
    'Use letras sin acentos y números, o marque «No consta».'
  );

export const CarValidationSchema = {
  placa: Yup.string()
    .required('Campo requerido')
    .matches(
      /^([A-Z0-9])+(-{1})([A-Z0-9])+$/g,
      'Solo se admiten numeros, letras mayusculas y el uso de un solo guión'
    ),
  marca: Yup.string()
    .required('Campo requerido')
    .matches(
      /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s.'-]+$/,
      'Solo se aceptan letras y signos comunes de marca'
    ),
  modelo: Yup.string()
    .required('Campo requerido')
    .matches(
      /^[a-zA-ZÀ-ÿ\u00f1\u00d10-9\s./-]+$/,
      'Solo se aceptan letras, números y signos comunes de modelo'
    ),
  color: Yup.string()
    .required('Campo requerido')
    .matches(
      /^[a-zA-ZÀ-ÿ\u00f1\u00d10-9\s./-]+$/,
      'Solo se aceptan letras, números y signos comunes de color'
    ),
  fabricado: Yup.string()
    .required('Campo requerido')
    .matches(/^\d{4}$/, 'Ingrese un año de cuatro dígitos')
    .test(
      'valid-year',
      'Ingrese un año entre 1900 y 2030',
      (value) => !value || (Number(value) >= 1900 && Number(value) <= 2030)
    ),
  capacidad: Yup.number()
    .transform((value, originalValue) =>
      originalValue === '' ? undefined : value
    )
    .when('clase', {
      is: (value) => value?.toLocaleLowerCase() !== 'camión pesado',
      then: (schema) =>
        schema
          .required('Campo requerido')
          .positive('Solo se permiten numeros positivos'),
    }),
  unidad_capacidad: Yup.string().when('clase', {
    is: (value) => value?.toLocaleLowerCase() !== 'camión pesado',
    then: (schema) =>
      schema
        .oneOf(['ASS', 'TON'], 'Seleccione ASS o TON')
        .required('Campo requerido'),
  }),
  dominio: Yup.string().required('Campo requerido'),
  clase: Yup.string()
    .required('Campo requerido')
    .oneOf(
      [
        'Automóvil',
        'Camión liviano',
        'Camión pesado',
        'Motocicleta',
        'Pick up',
      ],
      'Seleccione una clase admitida'
    ),
  tipo: Yup.string()
    .required('Campo requerido')
    .matches(
      /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s./-]+$/,
      'Solo se aceptan letras y signos comunes de tipo'
    ),
  ejes: Yup.string().when('clase', {
    is: (value) => value?.toLocaleLowerCase() === 'camión pesado',
    then: (schema) =>
      schema.matches(/^[1-9][0-9]*$/, {
        excludeEmptyString: true,
        message: 'Ingrese un número entero de ejes, por ejemplo 2.',
      }),
  }),
  tara: Yup.string().when('clase', {
    is: (value) => value?.toLocaleLowerCase() === 'camión pesado',
    then: (schema) => schema.required('Campo requerido'),
  }),
  tipo_capacidad: Yup.string().when('clase', {
    is: (value) => value?.toLocaleLowerCase() === 'camión pesado',
    then: (schema) => schema.required('Campo requerido'),
  }),
  cap_carga: Yup.string().when('clase', {
    is: (value) => value?.toLocaleLowerCase() === 'camión pesado',
    then: (schema) => schema.required('Campo requerido'),
  }),
  cap_maxima: Yup.string().when('clase', {
    is: (value) => value?.toLocaleLowerCase() === 'camión pesado',
    then: (schema) => schema.required('Campo requerido'),
  }),
  traccion: Yup.string().matches(/^[1-9][0-9]*x[1-9][0-9]*$/i, {
    excludeEmptyString: true,
    message: 'Ingrese la tracción en formato 4x2, 4x4 o 6x4.',
  }),
  num_motor: registrationNumber,
  num_chasis: registrationNumber,
  num_vin: registrationNumber,
};
