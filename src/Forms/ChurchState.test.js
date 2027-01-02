import { describe, expect, it } from 'vitest';
import {
  buildChurchRequest,
  churchInitialState,
  churchValidation,
} from './ChurchState';

const domicile = {
  department: 'San Salvador',
  municipality: 'San Salvador Centro',
  district: 'San Salvador',
};

const foundationDraft = () => {
  const state = churchInitialState('FOUNDATION');
  state.agent = {
    nombres: 'Ana',
    apellidos: 'Pérez',
    genero: 'Femenino',
    rol: 'Notario',
  };
  state.members[0] = {
    ...state.members[0],
    name: 'María López',
    identity: '01020304-5',
    birthDate: '2007-11-22',
    occupation: 'Docente',
    signature: 'Legible',
    domicile,
  };
  return state;
};

describe('captura de iglesia', () => {
  it('calcula años cumplidos usando la fecha del acta', () => {
    const state = foundationDraft();
    expect(churchValidation(state, 2).fields).toEqual({});
    const birthField = `members.${state.members[0].id}.birthDate`;
    state.meeting.date = '2025-11-21';
    expect(churchValidation(state, 2).fields[birthField]).toMatch(
      /entre 18 y 130 años/
    );
    expect(churchValidation(state, 4).fields['meeting.date']).toContain(
      'María López'
    );
    state.meeting.date = '2025-11-22';
    expect(churchValidation(state, 2).fields).toEqual({});
    expect(buildChurchRequest(state).members[0]).toMatchObject({ age: 18 });
    expect(buildChurchRequest(state).members[0]).not.toHaveProperty(
      'birthDate'
    );
  });

  it('pide la fecha de nacimiento en borradores anteriores y marca cada campo pendiente', () => {
    const state = foundationDraft();
    Object.assign(state.members[0], {
      age: 44,
      birthDate: undefined,
      occupation: '',
      identity: '123',
    });
    const member = `members.${state.members[0].id}`;
    const validation = churchValidation(state, 2);
    expect(Object.keys(validation.fields)).toEqual([
      `${member}.identity`,
      `${member}.birthDate`,
      `${member}.occupation`,
    ]);
    expect(validation.counts[`integrante-${state.members[0].id}`]).toBe(3);
    const filing = churchValidation(state, 5);
    expect(filing.fields).toMatchObject({
      'issuance.place.department': 'Seleccione el departamento.',
      'filing.email': 'Ingrese un correo de notificaciones válido.',
      'filing.hasInterestedParties': 'Declare si existen terceros interesados.',
    });
    expect(filing.fields).not.toHaveProperty('filing.authorizedIdentity');
    expect(
      churchValidation(state, 3).fields[`board.${state.board[0].id}.memberId`]
    ).toBe('Seleccione a la persona electa.');
  });
});
