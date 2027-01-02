import { DataTerritorialDivision } from '../Data/DataTerritorialDivision';
import { ageAt } from '../Functions/GetAge';
import { createAgentPayload } from './LegalPayload';

export const emptyChurchPlace = () => ({
  department: '',
  municipality: '',
  district: '',
});

export const newChurchMember = (foundation) => ({
  id: crypto.randomUUID(),
  name: '',
  identity: '',
  identityType: 'DUI',
  nationality: 'Salvadoreña',
  birthDate: '',
  occupation: '',
  domicile: emptyChurchPlace(),
  founder: foundation,
  signature: '',
  knownByNotary: false,
});

export const newChurchSeat = (title = '', duties = '') => ({
  id: crypto.randomUUID(),
  title,
  memberId: '',
  representative: false,
  certifier: false,
  duties,
});

export const churchInitialState = (mode) => ({
  mode,
  agent: null,
  preparer: null,
  church: {
    name: '',
    abbreviation: '',
    address: '',
    domicile: emptyChurchPlace(),
  },
  publication: {
    agreement: '',
    gazetteNumber: '',
    volume: '',
    date: '',
    amendmentDate: '',
  },
  meeting: {
    place: emptyChurchPlace(),
    date: '',
    time: '',
    actNumber: '1',
    folios: '',
    venue: '',
    book: 'Libro de Actas de Asamblea General',
    agreement: '',
    session: 'ordinaria',
    call: '1',
    attendance: '',
    quorumRequired: '',
    votes: '',
    electionRequirements: '',
    platform: '',
    hasRecording: '',
    termStart: '',
    termEnd: '',
  },
  issuance: { place: emptyChurchPlace(), date: '' },
  applicationIssuance: null,
  rosterIssuance: null,
  members: [newChurchMember(mode === 'FOUNDATION')],
  board: [
    {
      ...newChurchSeat(
        'Presidencia',
        'Presidir las sesiones y velar por el cumplimiento de los acuerdos.'
      ),
      representative: true,
    },
    {
      ...newChurchSeat(
        'Secretaría',
        'Llevar las actas y custodiar los registros de la iglesia.'
      ),
      certifier: true,
    },
    newChurchSeat(
      'Tesorería',
      'Llevar el control de los fondos de la iglesia y rendir cuentas a la Junta Directiva.'
    ),
    newChurchSeat(
      'Vocalía primera',
      'Apoyar a la Junta Directiva en la ejecución de sus acuerdos.'
    ),
    newChurchSeat(
      'Vocalía segunda',
      'Apoyar a la Junta Directiva en las actividades que esta le encomiende.'
    ),
  ],
  statutes: {
    purposes: '',
    branches: false,
    termYears: '2',
    quorum: '3',
    reelection: true,
  },
  filing: {
    email: '',
    inPerson: true,
    includeRoster: false,
    authorizedName: '',
    authorizedIdentity: '',
    hasInterestedParties: '',
    interestedParties: [],
    correctionReference: '',
    requestRecognized: false,
    certificateRecognized: false,
    rosterRecognized: false,
  },
});

const text = (value) => String(value ?? '').trim();
const empty = (value) => !text(value);
const email = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(value));
const purposes = (value) => value.split('\n').map(text).filter(Boolean);
const nullIfBlank = (value) => text(value) || null;
const integer = (value) => /^\d+$/.test(value) && Number(value) > 0;
const isDui = (value) => /^\d{8}-\d$/.test(text(value));
const normalized = (value) => text(value).toLocaleLowerCase('es-SV');
const countsBy = (items, key) => {
  const counts = new Map();
  for (const item of items) {
    const value = normalized(item[key]);
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
};

export function churchMemberAge(member, actDate) {
  const years = ageAt(member.birthDate, actDate);
  return years !== null && years >= 0 ? years : null;
}

export function churchValidation(state, step) {
  const {
    agent,
    church,
    publication,
    members,
    board,
    statutes,
    meeting,
    filing,
  } = state;
  const foundation = state.mode === 'FOUNDATION';
  const issues = {};
  const fields = {};
  const counts = {};
  const check = (section, field, invalid, message) => {
    if (!invalid) return;
    issues[section] ??= message;
    if (!field || !fields[field]) counts[section] = (counts[section] ?? 0) + 1;
    if (field) fields[field] ??= message;
  };
  const requiredFields = (section, path, values, labels) => {
    for (const [field, label] of Object.entries(labels)) {
      check(section, `${path}.${field}`, empty(values[field]), label);
    }
  };
  const place = (section, path, value) => {
    const departments = DataTerritorialDivision[value.department];
    const districts = departments?.[value.municipality];
    check(
      section,
      `${path}.department`,
      !departments,
      'Seleccione el departamento.'
    );
    check(
      section,
      `${path}.municipality`,
      !districts,
      'Seleccione el municipio.'
    );
    check(
      section,
      `${path}.district`,
      !districts?.includes(value.district),
      'Seleccione el distrito.'
    );
  };
  const positive = (section, field, value, message) =>
    check(section, field, !integer(value), message);
  switch (step) {
    case 0:
      check(
        'notario',
        null,
        !agent,
        'Seleccione al notario que autorizará el expediente.'
      );
      break;
    case 1:
      requiredFields('denominacion', 'church', church, {
        name: 'Ingrese el nombre oficial de la iglesia.',
      });
      if (foundation) {
        place('domicilio', 'church.domicile', church.domicile);
        requiredFields('domicilio', 'church', church, {
          address: 'Ingrese la dirección de la sede.',
        });
      } else {
        requiredFields('publicacion', 'publication', publication, {
          agreement: 'Ingrese el número del Acuerdo Ejecutivo.',
          gazetteNumber: 'Ingrese el número del Diario Oficial.',
          volume: 'Ingrese el tomo del Diario Oficial.',
          date: 'Ingrese la fecha de publicación de los estatutos.',
        });
      }
      break;
    case 2: {
      check(
        'nomina',
        null,
        !members.length,
        'Agregue al menos un integrante a la nómina.'
      );
      check(
        'nomina',
        members[0] ? `members.${members[0].id}.founder` : null,
        foundation && !members.some(({ founder }) => founder),
        'Identifique al menos un fundador entre los integrantes.'
      );
      const identityCounts = countsBy(members, 'identity');
      for (const member of members) {
        const section = `integrante-${member.id}`;
        const path = `members.${member.id}`;
        requiredFields(section, path, member, {
          name: 'Ingrese el nombre completo según el documento.',
          identityType: 'Seleccione el tipo de documento.',
          identity: 'Ingrese el número de documento.',
          nationality: 'Ingrese la nacionalidad.',
        });
        check(
          section,
          `${path}.identity`,
          member.identityType === 'DUI' && !isDui(member.identity),
          'Ingrese el DUI en formato 00000000-0.'
        );
        check(
          section,
          `${path}.identity`,
          (identityCounts.get(normalized(member.identity)) ?? 0) > 1,
          'Este documento de identidad está duplicado en la nómina.'
        );
        if (foundation && member.founder) {
          const date = member.birthDate;
          check(
            section,
            `${path}.birthDate`,
            ageAt(date, date) === null,
            'Ingrese una fecha de nacimiento válida.'
          );
          if (meeting.date && date) {
            const age = churchMemberAge(member, meeting.date);
            check(
              section,
              `${path}.birthDate`,
              age === null || age < 18 || age > 130,
              'La persona debe tener entre 18 y 130 años en la fecha del acta.'
            );
          }
          requiredFields(section, path, member, {
            occupation: 'Ingrese el oficio o la profesión.',
            signature: 'Indique la firma o marca tal como consta en el acta.',
          });
          place(section, `${path}.domicile`, member.domicile);
        }
      }
      break;
    }
    case 3: {
      const eligible = new Set(
        members
          .filter((member) => !foundation || member.founder)
          .map(({ id }) => id)
      );
      const titleCounts = countsBy(board, 'title');
      const memberCounts = countsBy(board, 'memberId');
      check(
        'cargos',
        null,
        !board.length,
        'Agregue al menos un cargo de la junta.'
      );
      for (const seat of board) {
        const path = `board.${seat.id}`;
        requiredFields('cargos', path, seat, {
          title: 'Ingrese el nombre del cargo.',
          ...(foundation
            ? { duties: 'Ingrese las atribuciones del cargo.' }
            : {}),
        });
        check(
          'cargos',
          `${path}.memberId`,
          !eligible.has(seat.memberId),
          'Seleccione a la persona electa.'
        );
        check(
          'cargos',
          `${path}.title`,
          (titleCounts.get(normalized(seat.title)) ?? 0) > 1,
          'Use un nombre distinto para este cargo.'
        );
        check(
          'cargos',
          `${path}.memberId`,
          (memberCounts.get(normalized(seat.memberId)) ?? 0) > 1,
          'Seleccione una persona diferente para este cargo.'
        );
      }
      check(
        'facultades',
        'board.representative',
        board.filter(({ representative }) => representative).length !== 1,
        'Seleccione el cargo que ejerce la representación legal.'
      );
      check(
        'facultades',
        'board.certifier',
        board.filter(({ certifier }) => certifier).length !== 1,
        'Seleccione el cargo con facultad para emitir certificaciones.'
      );
      if (foundation) {
        check(
          'fines',
          'statutes.purposes',
          !purposes(statutes.purposes).length,
          'Ingrese al menos un fin de la iglesia.'
        );
        check(
          'periodo-y-quorum',
          'statutes.termYears',
          !integer(statutes.termYears) || Number(statutes.termYears) > 20,
          'Ingrese un período entre 1 y 20 años.'
        );
        check(
          'periodo-y-quorum',
          'statutes.quorum',
          !integer(statutes.quorum) || Number(statutes.quorum) > board.length,
          'Ingrese un quórum entre uno y el número de cargos.'
        );
      }
      break;
    }
    case 4:
      requiredFields('libro', 'meeting', meeting, {
        actNumber: 'Ingrese el número del acta.',
        folios: 'Ingrese los folios.',
        ...(!foundation
          ? {
              book: 'Ingrese el nombre del libro.',
              agreement: 'Ingrese el número del punto o acuerdo.',
            }
          : {}),
      });
      place('reunion', 'meeting.place', meeting.place);
      requiredFields('reunion', 'meeting', meeting, {
        date: 'Ingrese la fecha de la reunión.',
        time: 'Ingrese la hora de la reunión.',
        ...(foundation
          ? { venue: 'Indique dónde se reunieron los fundadores.' }
          : {}),
      });
      if (foundation && meeting.date) {
        const affected = members.filter((member) => {
          if (!member.founder || !member.birthDate) return false;
          const age = churchMemberAge(member, meeting.date);
          return age === null || age < 18 || age > 130;
        });
        check(
          'reunion',
          'meeting.date',
          affected.length > 0,
          `Revise la fecha del acta o la fecha de nacimiento en Integrantes: ${affected.map(({ name }) => name).join(', ')}.`
        );
      }
      if (!foundation) {
        check(
          'reunion',
          'meeting.date',
          Boolean(meeting.date) && publication.date > meeting.date,
          'Use una fecha igual o posterior a la publicación de los estatutos.'
        );
        requiredFields('votacion', 'meeting', meeting, {
          session: 'Seleccione el tipo de asamblea.',
          call: 'Seleccione la convocatoria.',
        });
        positive(
          'votacion',
          'meeting.attendance',
          meeting.attendance,
          'Ingrese el número de asistentes.'
        );
        positive(
          'votacion',
          'meeting.quorumRequired',
          meeting.quorumRequired,
          'Ingrese el quórum requerido.'
        );
        positive(
          'votacion',
          'meeting.votes',
          meeting.votes,
          'Ingrese el número de votos a favor.'
        );
        check(
          'votacion',
          'meeting.attendance',
          integer(meeting.attendance) &&
            integer(meeting.quorumRequired) &&
            Number(meeting.attendance) < Number(meeting.quorumRequired),
          'La asistencia debe alcanzar el quórum.'
        );
        check(
          'votacion',
          'meeting.votes',
          integer(meeting.attendance) &&
            Number(meeting.votes) > Number(meeting.attendance),
          'El número de votos debe ser igual o menor que la asistencia.'
        );
        requiredFields('mandato', 'meeting', meeting, {
          termStart: 'Ingrese el inicio del período de la junta.',
          termEnd: 'Ingrese el fin del período de la junta.',
        });
        check(
          'mandato',
          'meeting.termEnd',
          Boolean(meeting.termStart) && meeting.termEnd <= meeting.termStart,
          'El fin del período debe ser posterior a su inicio.'
        );
        check(
          'asamblea-virtual',
          'meeting.hasRecording',
          !empty(meeting.platform) && empty(meeting.hasRecording),
          'Indique si se conservó el respaldo de la asamblea virtual.'
        );
      }
      break;
    case 5:
      for (const key of ['issuance', 'applicationIssuance', 'rosterIssuance']) {
        const item = state[key];
        if (!item) continue;
        place('emision', `${key}.place`, item.place);
        check(
          'emision',
          `${key}.date`,
          !item.date,
          'Ingrese la fecha de emisión.'
        );
        check(
          'emision',
          `${key}.date`,
          item.date < meeting.date,
          'Use una fecha igual o posterior a la del acta.'
        );
      }
      check(
        'notificaciones',
        'filing.email',
        !email(filing.email),
        'Ingrese un correo de notificaciones válido.'
      );
      check(
        'notificaciones',
        'filing.authorizedName',
        empty(filing.authorizedName) && !empty(filing.authorizedIdentity),
        'Ingrese el nombre de la persona autorizada.'
      );
      check(
        'notificaciones',
        'filing.authorizedIdentity',
        empty(filing.authorizedIdentity) && !empty(filing.authorizedName),
        'Ingrese el documento de la persona autorizada.'
      );
      check(
        'terceros',
        'filing.hasInterestedParties',
        empty(filing.hasInterestedParties),
        'Declare si existen terceros interesados.'
      );
      if (filing.hasInterestedParties === 'yes') {
        check(
          'terceros',
          null,
          !filing.interestedParties.length,
          'Agregue al menos un tercero interesado.'
        );
        for (const party of filing.interestedParties) {
          const path = `filing.interestedParties.${party.id}`;
          requiredFields('terceros', path, party, {
            name: 'Ingrese el nombre del tercero interesado.',
          });
          check(
            'terceros',
            `${path}.email`,
            !email(party.email),
            'Ingrese un correo de notificaciones válido.'
          );
          place('terceros', `${path}.domicile`, party.domicile);
        }
      }
      break;
    default:
  }
  return { issues, fields, counts };
}

export const churchStepIssue = (state, step) =>
  Object.values(churchValidation(state, step).issues)[0] || '';

export function buildChurchRequest(state) {
  const {
    mode,
    agent,
    church,
    publication,
    members,
    board,
    statutes,
    meeting,
    filing,
    issuance,
  } = state;
  const foundation = mode === 'FOUNDATION';
  const people = new Map(members.map((member) => [member.id, member]));
  return {
    mode,
    notary: createAgentPayload(agent),
    ...church,
    domicile: foundation ? church.domicile : null,
    publication: foundation
      ? null
      : {
          ...publication,
          amendmentDate: nullIfBlank(publication.amendmentDate),
        },
    meeting: {
      ...meeting,
      call: foundation ? null : Number(meeting.call),
      attendance: foundation ? null : Number(meeting.attendance),
      quorumRequired: foundation ? null : Number(meeting.quorumRequired),
      votes: foundation ? null : Number(meeting.votes),
      termStart: nullIfBlank(meeting.termStart),
      termEnd: nullIfBlank(meeting.termEnd),
      hasRecording:
        meeting.hasRecording === '' ? null : meeting.hasRecording === 'yes',
    },
    issuance,
    applicationIssuance: state.applicationIssuance,
    rosterIssuance: state.rosterIssuance,
    members: members.map((member) => ({
      name: member.name,
      identityType: member.identityType,
      nationality: member.nationality,
      occupation: member.occupation,
      founder: member.founder,
      signature: member.signature,
      knownByNotary: member.knownByNotary,
      identity: text(member.identity),
      age: member.founder ? churchMemberAge(member, meeting.date) : null,
      domicile: member.founder ? member.domicile : null,
    })),
    board: board.map((seat) => ({
      title: seat.title,
      representative: seat.representative,
      certifier: seat.certifier,
      duties: seat.duties,
      identity: text(people.get(seat.memberId)?.identity),
    })),
    statutes: foundation
      ? {
          ...statutes,
          purposes: purposes(statutes.purposes),
          termYears: Number(statutes.termYears),
          quorum: Number(statutes.quorum),
        }
      : null,
    filing: {
      ...filing,
      hasInterestedParties: filing.hasInterestedParties === 'yes',
      interestedParties:
        filing.hasInterestedParties === 'yes'
          ? filing.interestedParties.map(({ name, domicile, email }) => ({
              name,
              domicile,
              email,
            }))
          : [],
    },
  };
}
