import { setLocale } from 'yup';

setLocale({
  mixed: {
    default: 'Ingrese un valor válido',
    required: 'Campo requerido',
    notType: ({ type }) =>
      type === 'number'
        ? 'Ingrese un número válido'
        : 'Ingrese un valor válido',
  },
  number: {
    integer: 'Ingrese un número entero',
    positive: 'Debe ser mayor que 0',
  },
});
