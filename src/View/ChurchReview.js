import { formatDate } from '../Functions/DateFormat';
import { churchMemberAge } from '../Forms/ChurchState';

const place = (location) =>
  [location.district, location.municipality, location.department]
    .filter(Boolean)
    .join(', ');
const name = (person) =>
  [person?.nombres || person?.nombre, person?.apellidos || person?.apellido]
    .filter(Boolean)
    .join(' ');
const yesNo = (value) => (value ? 'Sí' : 'No');

export function churchReviewSections(state) {
  const {
    church,
    publication,
    mode,
    meeting,
    issuance,
    members,
    board,
    statutes,
    filing,
  } = state;
  const foundation = mode === 'FOUNDATION';
  const people = new Map(members.map((member) => [member.id, member]));
  const signers = members.filter(({ id }) =>
    board.some(
      (seat) =>
        seat.memberId === id &&
        (seat.certifier || (!filing.inPerson && seat.representative))
    )
  );
  const sections = [
    {
      title: 'Responsables',
      step: 0,
      summary: name(state.agent),
      values: [
        ['Notario', name(state.agent)],
        ['Preparado por', name(state.preparer)],
      ],
    },
    {
      title: 'Iglesia',
      step: 1,
      summary: church.name,
      values: [
        ['Nombre oficial', church.name],
        ...(foundation
          ? [
              ['Abreviatura', church.abbreviation],
              ['Dirección', church.address],
              ['Domicilio', place(church.domicile)],
            ]
          : [
              ['Acuerdo Ejecutivo', publication.agreement],
              ['Diario Oficial', publication.gazetteNumber],
              ['Tomo', publication.volume],
              ['En publicación desde', formatDate(publication.date)],
              [
                'Publicación de reformas',
                formatDate(publication.amendmentDate),
              ],
            ]),
      ],
    },
    {
      title: 'Integrantes',
      step: 2,
      summary: `${members.length} en la nómina`,
      groups: members.map((member) => ({
        id: member.id,
        title: member.name.trim() || 'Integrante sin nombre',
        values: [
          ['Identificación', `${member.identityType} ${member.identity}`],
          ['Nacionalidad', member.nationality],
          ...(member.founder
            ? [
                ['Fecha de nacimiento', formatDate(member.birthDate)],
                [
                  'Edad a la fecha del acta',
                  churchMemberAge(member, meeting.date),
                ],
                ['Oficio', member.occupation],
                ['Domicilio', place(member.domicile)],
                ['Firma o marca', member.signature],
              ]
            : []),
        ],
      })),
    },
    {
      title: foundation ? 'Junta directiva y estatutos' : 'Junta directiva',
      step: 3,
      summary: `${board.length} cargos`,
      values: foundation
        ? [
            ['Fines', statutes.purposes, true],
            ['Período en años', statutes.termYears],
            ['Quórum', statutes.quorum],
            ['Reelección', yesNo(statutes.reelection)],
            ['Facultad de establecer filiales', yesNo(statutes.branches)],
          ]
        : [],
      groups: board.map((seat) => ({
        id: seat.id,
        title: seat.title.trim() || 'Cargo sin nombre',
        values: [
          ['Persona electa', people.get(seat.memberId)?.name],
          ['Representación legal', yesNo(seat.representative)],
          ['Facultad para certificar', yesNo(seat.certifier)],
          ...(foundation ? [['Atribuciones', seat.duties, true]] : []),
        ],
      })),
    },
    {
      title: 'Acta',
      step: 4,
      summary: formatDate(meeting.date),
      values: [
        ['Fecha', formatDate(meeting.date)],
        ['Hora', meeting.time],
        ['Lugar', place(meeting.place)],
        ['Acta', meeting.actNumber],
        ['Folios', meeting.folios],
        ...(foundation
          ? [['Local', meeting.venue]]
          : [
              ['Libro', meeting.book],
              ['Punto o acuerdo', meeting.agreement],
              ['Asamblea', meeting.session],
              ['Convocatoria', meeting.call === '1' ? 'Primera' : 'Segunda'],
              ['Asistencia', meeting.attendance],
              ['Quórum requerido', meeting.quorumRequired],
              ['Votos a favor', meeting.votes],
              ['Inicio del período', formatDate(meeting.termStart)],
              ['Fin del período', formatDate(meeting.termEnd)],
              ['Requisitos especiales cumplidos', meeting.electionRequirements],
              ...(meeting.platform
                ? [
                    ['Plataforma virtual', meeting.platform],
                    ['Respaldo digital', yesNo(meeting.hasRecording === 'yes')],
                  ]
                : []),
            ]),
      ],
    },
    {
      title: 'Solicitud y firmas',
      step: 5,
      summary: filing.email,
      values: [
        ['Lugar de emisión', place(issuance.place)],
        ['Fecha de emisión', formatDate(issuance.date)],
        ...[
          ['Solicitud', state.applicationIssuance],
          ['Nómina', state.rosterIssuance],
        ]
          .filter(([, details]) => details)
          .flatMap(([label, details]) => [
            [`Lugar · ${label}`, place(details.place)],
            [`Fecha · ${label}`, formatDate(details.date)],
          ]),
        ['Correo de notificaciones', filing.email],
        ['Persona autorizada', filing.authorizedName],
        ['Documento de la persona autorizada', filing.authorizedIdentity],
        ['Prevención', filing.correctionReference],
        ['Presentación personal', yesNo(filing.inPerson)],
        ['Adjunta nómina', yesNo(filing.includeRoster)],
        ['Terceros interesados', yesNo(filing.hasInterestedParties === 'yes')],
        ...(!filing.inPerson
          ? [['Firma de solicitud reconocida', yesNo(filing.requestRecognized)]]
          : []),
        [
          'Firma de certificación reconocida',
          yesNo(filing.certificateRecognized),
        ],
        ['Firma de nómina reconocida', yesNo(filing.rosterRecognized)],
      ],
      groups: [
        ...signers.map((signer) => ({
          title: signer.name,
          values: [
            [
              'Conocido personalmente por el notario',
              yesNo(signer.knownByNotary),
            ],
          ],
        })),
        ...(filing.hasInterestedParties === 'yes'
          ? filing.interestedParties.map((party, index) => ({
              title: `Tercero interesado ${index + 1}`,
              values: [
                ['Nombre', party.name],
                ['Domicilio', place(party.domicile)],
                ['Correo', party.email],
              ],
            }))
          : []),
      ],
    },
  ];
  const accents = [
    'primary.main',
    'secondary.main',
    'success.main',
    'info.main',
    'warning.main',
    'primary.dark',
  ];
  return sections.map(({ values, groups, ...section }, index) => ({
    ...section,
    accent: accents[index],
    values,
    groups:
      values?.length && groups?.length
        ? [{ title: 'Datos generales', values }, ...groups]
        : groups,
  }));
}
