export const workflowButtons = (back, review = false) => [
  { type: 'button', text: 'Atrás', variant: 'outlined', action: back },
  {
    type: 'submit',
    text: review ? 'Guardar y revisar' : 'Guardar y continuar',
    variant: 'contained',
  },
];
