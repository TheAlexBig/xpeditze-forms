import { defaultStyle } from './FormStyles';

export const viewDefaultEdit = (action) => ({
  color: 'secondary',
  variant: 'contained',
  style: defaultStyle.button,
  type: 'submit',
  action: action || (() => {}),
  text: 'Modificar',
});

export const formButton = (action) => ({
  color: 'primary',
  variant: 'contained',
  style: defaultStyle.button,
  type: 'submit',
  action: action || (() => {}),
  text: 'Guardar',
});

export const workflowButtons = (back, review = false) => [
  { type: 'button', text: 'Atrás', variant: 'outlined', action: back },
  {
    type: 'submit',
    text: review ? 'Guardar y revisar' : 'Guardar y continuar',
    variant: 'contained',
  },
];
