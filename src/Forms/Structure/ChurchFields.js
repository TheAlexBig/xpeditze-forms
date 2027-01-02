import { createContext, useContext, useId, useState } from 'react';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  churchMemberAge,
  emptyChurchPlace,
  newChurchMember,
  newChurchSeat,
} from '../ChurchState';
import { formatDui } from '../PersonMemory';
import DateField from './DateField';
import { ProgressiveFieldGroup } from './FormScaffold';
import SavedPersonSearch from './SavedPersonSearch';
import {
  PersonDocumentField,
  PersonOccupationField,
  PersonTerritoryFields,
} from './PersonFields';

export const ChurchFieldErrors = createContext({});

const errorProps = (errors, name) =>
  errors[name] ? { error: true, helperText: errors[name] } : {};

export function ChurchField({
  value,
  onChange,
  options,
  type,
  name,
  ...props
}) {
  const errors = useContext(ChurchFieldErrors);
  const fieldProps = { ...props, name, ...errorProps(errors, name) };
  const change = (event) => onChange(event.target.value);
  if (type === 'date') {
    return (
      <DateField
        fullWidth
        value={value || ''}
        onChange={change}
        {...fieldProps}
      />
    );
  }
  return (
    <TextField
      fullWidth
      select={Boolean(options)}
      value={value}
      type={type}
      onChange={change}
      slotProps={type === 'time' ? { inputLabel: { shrink: true } } : undefined}
      {...fieldProps}
    >
      {options?.map((option) => {
        const { key, label } =
          typeof option === 'string' ? { key: option, label: option } : option;
        return (
          <MenuItem key={key} value={key}>
            {label}
          </MenuItem>
        );
      })}
    </TextField>
  );
}

function Fields({ values, onChange, fields, path }) {
  return (
    <Grid container spacing={2}>
      {fields.map(([key, label, { columns = 6, ...props } = {}]) => (
        <Grid key={key} size={{ xs: 12, sm: columns }}>
          <ChurchField
            name={`${path}.${key}`}
            label={label}
            value={values[key] ?? ''}
            onChange={(value) =>
              onChange({
                ...values,
                [key]: value,
              })
            }
            {...props}
          />
        </Grid>
      ))}
    </Grid>
  );
}

function Choice({ label, value, onChange, name }) {
  const error = useContext(ChurchFieldErrors)[name];
  const messageId = useId();
  const control = (
    <FormControlLabel
      label={label}
      control={
        <Checkbox
          checked={value}
          onChange={(event) => onChange(event.target.checked)}
          slotProps={{
            input: {
              name,
              'aria-invalid': error ? true : undefined,
              'aria-describedby': error ? messageId : undefined,
            },
          }}
        />
      }
    />
  );
  return error ? (
    <FormControl error>
      {control}
      <FormHelperText id={messageId}>{error}</FormHelperText>
    </FormControl>
  ) : (
    control
  );
}

function PlaceFields({ label, value, onChange, path }) {
  const errors = useContext(ChurchFieldErrors);
  return (
    <Stack
      component="fieldset"
      spacing={1}
      sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}
    >
      {label && (
        <Typography component="legend" variant="body2" fontWeight={650}>
          {label}
        </Typography>
      )}
      <Grid container spacing={2}>
        <PersonTerritoryFields
          place={value}
          columns={4}
          fieldProps={(field) => ({
            name: `${path}.${field}`,
            ...errorProps(errors, `${path}.${field}`),
          })}
          onChange={(field, next) => {
            if (field === 'department')
              onChange({ ...emptyChurchPlace(), department: next });
            else if (field === 'municipality')
              onChange({ ...value, municipality: next, district: '' });
            else onChange({ ...value, district: next });
          }}
        />
      </Grid>
    </Stack>
  );
}

function useSections({ issues, counts, attempt, invalidSection }, first) {
  const idPrefix = useId();
  const [selection, setSelection] = useState({ attempt, id: first });
  const active =
    selection.attempt === attempt ? selection.id : invalidSection || first;
  const select = (id) => setSelection({ attempt, id });
  const section = (id, options = {}) => {
    const idWithPrefix = idPrefix + id;
    const message = attempt ? issues[id] : '';
    return {
      id: idWithPrefix,
      expanded: active === id,
      onSelect: (open) => select(open ? id : null),
      complete: !issues[id] && !options.optional,
      optional: options.optional,
      accent: options.accent,
      errorCount: message ? counts[id] : 0,
      description: message || options.description,
    };
  };
  return { section, select };
}

function Entry({ title, onRemove, children }) {
  return (
    <Stack
      component="section"
      spacing={1.5}
      sx={{
        p: 1.5,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'background.paper',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        spacing={2}
      >
        <Typography
          component="h3"
          variant="subtitle2"
          sx={{ minWidth: 0, overflowWrap: 'anywhere', py: 0.5 }}
        >
          {title}
        </Typography>
        <Button
          type="button"
          color="error"
          variant="outlined"
          size="small"
          sx={{ flexShrink: 0 }}
          onClick={onRemove}
          aria-label={`Quitar ${title}`}
        >
          Quitar
        </Button>
      </Stack>
      {children}
    </Stack>
  );
}

const required = { required: true };
const wide = { columns: 12 };
const date = { type: 'date' };
const integer = { type: 'number', required: true };
const yesNo = [
  { key: 'yes', label: 'Sí' },
  { key: 'no', label: 'No' },
];
const replaceEntry = (items, replacement) =>
  items.map((item) => (item.id === replacement.id ? replacement : item));
const removeEntry = (items, id) => items.filter((item) => item.id !== id);

export function ChurchIdentityFields({ state, update, validation }) {
  const { section } = useSections(validation, 'denominacion');
  const { church, publication, mode } = state;
  const foundation = mode === 'FOUNDATION';
  const updateChurch = (value) => update('church', value);
  return (
    <>
      <ProgressiveFieldGroup
        {...section('denominacion')}
        title="Denominación de la iglesia"
      >
        <Fields
          path="church"
          values={church}
          onChange={updateChurch}
          fields={
            foundation
              ? [
                  ['name', 'Nombre oficial', { ...required, columns: 8 }],
                  ['abbreviation', 'Abreviatura (opcional)', { columns: 4 }],
                ]
              : [
                  [
                    'name',
                    'Nombre según el Acuerdo Ejecutivo',
                    { ...required, ...wide },
                  ],
                ]
          }
        />
      </ProgressiveFieldGroup>
      {foundation ? (
        <ProgressiveFieldGroup
          {...section('domicilio', { accent: 'info.main' })}
          title="Domicilio y sede"
        >
          <Stack spacing={2}>
            <PlaceFields
              path="church.domicile"
              value={church.domicile}
              onChange={(domicile) => updateChurch({ ...church, domicile })}
            />
            <Fields
              path="church"
              values={church}
              onChange={updateChurch}
              fields={[
                ['address', 'Dirección de la sede', { ...required, ...wide }],
              ]}
            />
          </Stack>
        </ProgressiveFieldGroup>
      ) : (
        <ProgressiveFieldGroup
          {...section('publicacion', { accent: 'info.main' })}
          title="Acuerdo Ejecutivo y Diario Oficial"
        >
          <Fields
            path="publication"
            values={publication}
            onChange={(value) => update('publication', value)}
            fields={[
              [
                'agreement',
                'Número del Acuerdo Ejecutivo',
                { ...required, columns: 4 },
              ],
              [
                'gazetteNumber',
                'Número del Diario Oficial',
                { ...required, columns: 4 },
              ],
              [
                'volume',
                'Tomo del Diario Oficial',
                { ...required, columns: 4 },
              ],
              [
                'date',
                'Fecha de publicación de estatutos',
                { ...date, ...required },
              ],
              [
                'amendmentDate',
                'Fecha de publicación de reformas (opcional)',
                date,
              ],
            ]}
          />
        </ProgressiveFieldGroup>
      )}
    </>
  );
}

export function ChurchMemberFields({ state, update, people, validation }) {
  const errors = useContext(ChurchFieldErrors);
  const { members, mode } = state;
  const foundation = mode === 'FOUNDATION';
  const memberSection = (id) => `integrante-${id}`;
  const memberIssues = Object.fromEntries(
    Object.entries(validation.issues).filter(([id]) =>
      id.startsWith('integrante-')
    )
  );
  const { section, select } = useSections(
    {
      attempt: validation.attempt,
      invalidSection: validation.invalidSection,
      counts: validation.counts,
      issues: memberIssues,
    },
    members[0] ? memberSection(members[0].id) : null
  );
  const addMember = () => {
    const member = newChurchMember(foundation);
    update('members', [...members, member]);
    select(memberSection(member.id));
  };
  return (
    <>
      {members.map((member, index) => {
        const replace = (value) =>
          update('members', replaceEntry(members, value));
        const usesDui = member.identityType === 'DUI';
        const path = `members.${member.id}`;
        const age = churchMemberAge(member, state.meeting.date);
        return (
          <ProgressiveFieldGroup
            key={member.id}
            {...section(memberSection(member.id), {
              description: [member.identity, member.founder && 'Fundador']
                .filter(Boolean)
                .join(' · '),
            })}
            title={member.name.trim() || 'Integrante sin nombre'}
          >
            <Stack spacing={2}>
              <SavedPersonSearch
                people={people}
                onLoad={(person) =>
                  replace({
                    ...member,
                    name: [person.nombre, person.apellido]
                      .filter(Boolean)
                      .join(' '),
                    identity: formatDui(person.documento),
                    identityType: 'DUI',
                    nationality: person.nacionalidad || 'Salvadoreña',
                    occupation: person.oficio || '',
                    birthDate: person.fecha_nacimiento || '',
                    domicile: {
                      department: person.departamento || '',
                      municipality: person.municipio || '',
                      district: person.distrito || person.domicilio || '',
                    },
                  })
                }
              />
              <Fields
                path={path}
                values={member}
                onChange={replace}
                fields={[
                  [
                    'name',
                    'Nombre completo según documento',
                    { ...required, ...wide },
                  ],
                ]}
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <ChurchField
                    required
                    name={`${path}.identityType`}
                    label="Tipo de documento"
                    options={[
                      'DUI',
                      'Carné de residencia',
                      'Pasaporte',
                      'Carné de minoridad',
                    ]}
                    value={member.identityType}
                    onChange={(identityType) =>
                      replace({
                        ...member,
                        identityType,
                        identity:
                          identityType === 'DUI'
                            ? formatDui(member.identity)
                            : member.identity,
                      })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <PersonDocumentField
                    name={`${path}.identity`}
                    usesDui={usesDui}
                    identityType={member.identityType}
                    value={member.identity}
                    onChange={(identity) => replace({ ...member, identity })}
                    {...errorProps(errors, `${path}.identity`)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <ChurchField
                    required
                    name={`${path}.nationality`}
                    label="Nacionalidad"
                    value={member.nationality}
                    onChange={(nationality) =>
                      replace({ ...member, nationality })
                    }
                  />
                </Grid>
              </Grid>
              {foundation && (
                <Choice
                  name={`${path}.founder`}
                  label="Comparece como fundador"
                  value={member.founder}
                  onChange={(founder) => replace({ ...member, founder })}
                />
              )}
              {member.founder && (
                <>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <ChurchField
                        required
                        type="date"
                        name={`${path}.birthDate`}
                        label="Fecha de nacimiento"
                        value={member.birthDate || ''}
                        onChange={(birthDate) =>
                          replace({ ...member, birthDate })
                        }
                        helperText={
                          age === null
                            ? 'La edad se calcula con la fecha del acta.'
                            : `Edad a la fecha del acta: ${age} años.`
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <PersonOccupationField
                        name={`${path}.occupation`}
                        value={member.occupation}
                        people={people}
                        onChange={(occupation) =>
                          replace({ ...member, occupation })
                        }
                        {...errorProps(errors, `${path}.occupation`)}
                      />
                    </Grid>
                  </Grid>
                  <PlaceFields
                    path={`${path}.domicile`}
                    label="Domicilio de la persona fundadora"
                    value={member.domicile}
                    onChange={(domicile) => replace({ ...member, domicile })}
                  />
                  <Fields
                    path={path}
                    values={member}
                    onChange={replace}
                    fields={[
                      [
                        'signature',
                        'Firma o marca tal como consta en el acta',
                        {
                          ...required,
                          ...wide,
                          helperText:
                            'Ejemplos: firma legible, ilegible o huella con firma a ruego.',
                        },
                      ],
                    ]}
                  />
                </>
              )}
              <Button
                type="button"
                color="error"
                variant="outlined"
                size="small"
                sx={{ alignSelf: 'flex-start' }}
                onClick={() => {
                  const remaining = removeEntry(members, member.id);
                  update('members', remaining);
                  const next = remaining[Math.min(index, remaining.length - 1)];
                  select(next ? memberSection(next.id) : null);
                }}
              >
                Quitar integrante
              </Button>
            </Stack>
          </ProgressiveFieldGroup>
        );
      })}
      <Button
        type="button"
        variant="outlined"
        disabled={members.length >= 500}
        onClick={addMember}
      >
        Agregar integrante
      </Button>
    </>
  );
}

export function ChurchBoardFields({ state, update, validation }) {
  const { section } = useSections(validation, 'cargos');
  const { board, members, statutes, mode } = state;
  const foundation = mode === 'FOUNDATION';
  const candidates = members
    .filter(({ founder }) => !foundation || founder)
    .map(({ id, name, identity }) => ({
      key: id,
      label:
        [name, identity].filter(Boolean).join(' · ') ||
        'Integrante sin identificar',
    }));
  const roles = board.map(({ id, title }) => ({
    key: id,
    label: title || 'Cargo sin nombre',
  }));
  const updateStatutes = (value) => update('statutes', value);
  return (
    <>
      <ProgressiveFieldGroup
        {...section('cargos')}
        title="Integración de la junta directiva"
      >
        <Stack spacing={1.5}>
          {board.map((seat) => (
            <Entry
              key={seat.id}
              title={seat.title.trim() || 'Cargo sin nombre'}
              onRemove={() => update('board', removeEntry(board, seat.id))}
            >
              <Fields
                path={`board.${seat.id}`}
                values={seat}
                onChange={(value) =>
                  update('board', replaceEntry(board, value))
                }
                fields={[
                  ['title', 'Nombre del cargo según los estatutos', required],
                  [
                    'memberId',
                    'Persona electa',
                    {
                      ...required,
                      options: candidates,
                      disabled: candidates.length === 0,
                    },
                  ],
                  ...(foundation
                    ? [
                        [
                          'duties',
                          'Atribuciones',
                          { ...required, ...wide, multiline: true, minRows: 2 },
                        ],
                      ]
                    : []),
                ]}
              />
            </Entry>
          ))}
          <Button
            type="button"
            variant="outlined"
            disabled={board.length >= 40}
            sx={{ alignSelf: 'flex-start' }}
            onClick={() => update('board', [...board, newChurchSeat()])}
          >
            Agregar cargo
          </Button>
        </Stack>
      </ProgressiveFieldGroup>
      <ProgressiveFieldGroup
        {...section('facultades', { accent: 'info.main' })}
        title="Representación legal y certificaciones"
      >
        <Grid container spacing={2}>
          {[
            ['representative', 'Cargo que ejerce la representación legal'],
            ['certifier', 'Cargo con facultad para emitir certificaciones'],
          ].map(([field, label]) => (
            <Grid key={field} size={{ xs: 12, sm: 6 }}>
              <ChurchField
                required
                name={`board.${field}`}
                label={label}
                options={roles}
                disabled={!roles.length}
                value={board.find((seat) => seat[field])?.id || ''}
                onChange={(id) =>
                  update(
                    'board',
                    board.map((seat) => ({ ...seat, [field]: seat.id === id }))
                  )
                }
              />
            </Grid>
          ))}
        </Grid>
      </ProgressiveFieldGroup>
      {foundation && (
        <>
          <ProgressiveFieldGroup
            {...section('fines', { accent: 'success.main' })}
            title="Estatutos · Fines y filiales"
          >
            <Fields
              path="statutes"
              values={statutes}
              onChange={updateStatutes}
              fields={[
                [
                  'purposes',
                  'Fines religiosos',
                  {
                    ...required,
                    ...wide,
                    multiline: true,
                    minRows: 3,
                    helperText: 'Escriba un fin por línea.',
                  },
                ],
              ]}
            />
            <Choice
              label="Incluir la facultad de establecer filiales"
              value={statutes.branches}
              onChange={(branches) => updateStatutes({ ...statutes, branches })}
            />
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            {...section('periodo-y-quorum', { accent: 'warning.main' })}
            title="Estatutos · Período, quórum y reelección"
          >
            <Fields
              path="statutes"
              values={statutes}
              onChange={updateStatutes}
              fields={[
                ['termYears', 'Duración de la junta en años', integer],
                [
                  'quorum',
                  'Integrantes necesarios para el quórum de junta',
                  integer,
                ],
              ]}
            />
            <Choice
              label="Permitir la reelección de la junta"
              value={statutes.reelection}
              onChange={(reelection) =>
                updateStatutes({ ...statutes, reelection })
              }
            />
          </ProgressiveFieldGroup>
        </>
      )}
    </>
  );
}

export function ChurchMeetingFields({ state, update, validation }) {
  const { section } = useSections(validation, 'libro');
  const { meeting, mode } = state;
  const foundation = mode === 'FOUNDATION';
  const updateMeeting = (value) => update('meeting', value);
  return (
    <>
      <ProgressiveFieldGroup
        {...section('libro')}
        title="Identificación del acta"
      >
        <Fields
          path="meeting"
          values={meeting}
          onChange={updateMeeting}
          fields={[
            ...(!foundation
              ? [
                  [
                    'book',
                    'Nombre del libro de actas',
                    { ...required, ...wide },
                  ],
                ]
              : []),
            [
              'actNumber',
              'Número de acta',
              { ...required, columns: foundation ? 6 : 4 },
            ],
            ['folios', 'Folios', { ...required, columns: foundation ? 6 : 4 }],
            ...(!foundation
              ? [
                  [
                    'agreement',
                    'Número del punto o acuerdo',
                    { ...required, columns: 4 },
                  ],
                ]
              : []),
          ]}
        />
      </ProgressiveFieldGroup>
      <ProgressiveFieldGroup
        {...section('reunion', { accent: 'info.main' })}
        title="Lugar, fecha y hora de la reunión"
      >
        <Stack spacing={2}>
          <PlaceFields
            path="meeting.place"
            value={meeting.place}
            onChange={(place) => updateMeeting({ ...meeting, place })}
          />
          <Fields
            path="meeting"
            values={meeting}
            onChange={updateMeeting}
            fields={[
              ['date', 'Fecha de la reunión', { ...date, ...required }],
              ['time', 'Hora de la reunión', { type: 'time', ...required }],
              ...(foundation
                ? [
                    [
                      'venue',
                      'Dirección o local de la reunión',
                      { ...required, ...wide },
                    ],
                  ]
                : []),
            ]}
          />
        </Stack>
      </ProgressiveFieldGroup>
      {!foundation && (
        <>
          <ProgressiveFieldGroup
            {...section('votacion', { accent: 'warning.main' })}
            title="Asamblea, convocatoria y votación"
          >
            <Fields
              path="meeting"
              values={meeting}
              onChange={updateMeeting}
              fields={[
                [
                  'session',
                  'Tipo de asamblea',
                  {
                    options: [
                      { key: 'ordinaria', label: 'Ordinaria' },
                      { key: 'extraordinaria', label: 'Extraordinaria' },
                    ],
                    ...required,
                  },
                ],
                [
                  'call',
                  'Convocatoria en la que se cumplió el quórum',
                  {
                    options: [
                      { key: '1', label: 'Primera' },
                      { key: '2', label: 'Segunda' },
                    ],
                    ...required,
                  },
                ],
                [
                  'attendance',
                  'Miembros asistentes',
                  { ...integer, columns: 4 },
                ],
                [
                  'quorumRequired',
                  'Quórum requerido para esta convocatoria',
                  { ...integer, columns: 4 },
                ],
                ['votes', 'Votos a favor', { ...integer, columns: 4 }],
              ]}
            />
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            {...section('mandato', { accent: 'success.main' })}
            title="Período de la junta electa"
          >
            <Fields
              path="meeting"
              values={meeting}
              onChange={updateMeeting}
              fields={[
                [
                  'termStart',
                  'Inicio del período de la junta',
                  { ...date, ...required },
                ],
                [
                  'termEnd',
                  'Fin del período de la junta',
                  { ...date, ...required },
                ],
                [
                  'electionRequirements',
                  'Requisitos especiales cumplidos (si constan en los estatutos)',
                  { ...wide, multiline: true },
                ],
              ]}
            />
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            {...section('asamblea-virtual', { optional: !meeting.platform })}
            title="Asamblea virtual"
          >
            <Fields
              path="meeting"
              values={meeting}
              onChange={updateMeeting}
              fields={[
                [
                  'platform',
                  'Plataforma de la asamblea (si fue virtual)',
                  meeting.platform ? {} : wide,
                ],
                ...(meeting.platform
                  ? [
                      [
                        'hasRecording',
                        '¿Se conservó un respaldo digital?',
                        { options: yesNo, ...required },
                      ],
                    ]
                  : []),
              ]}
            />
          </ProgressiveFieldGroup>
        </>
      )}
    </>
  );
}

const alternateIssuances = [
  ['applicationIssuance', 'solicitud'],
  ['rosterIssuance', 'constancia de nómina'],
];

function IssuanceFields({ value, onChange, label, path }) {
  return (
    <Stack spacing={2}>
      <PlaceFields
        path={`${path}.place`}
        label={label}
        value={value.place}
        onChange={(place) => onChange({ ...value, place })}
      />
      <Fields
        path={path}
        values={value}
        onChange={onChange}
        fields={[
          [
            'date',
            label ? `Fecha de emisión · ${label}` : 'Fecha de emisión',
            { ...date, ...required },
          ],
        ]}
      />
    </Stack>
  );
}

export function ChurchFilingFields({ state, update, validation }) {
  const { section } = useSections(validation, 'emision');
  const { filing, issuance, members, board } = state;
  const signers = members.filter(({ id }) =>
    board.some(
      (seat) =>
        seat.memberId === id &&
        (seat.certifier || (!filing.inPerson && seat.representative))
    )
  );
  const updateFiling = (value) => update('filing', value);
  return (
    <>
      <ProgressiveFieldGroup
        {...section('emision')}
        title="Lugar y fecha de emisión"
      >
        <Stack spacing={2}>
          <IssuanceFields
            path="issuance"
            value={issuance}
            onChange={(value) => update('issuance', value)}
          />
          {alternateIssuances.map(([key, label]) => {
            const separate = state[key];
            return (
              <Stack key={key} spacing={1.5}>
                <Choice
                  label={`Indicar otro lugar o fecha para la ${label}`}
                  value={Boolean(separate)}
                  onChange={(enabled) =>
                    update(key, enabled ? { ...issuance } : null)
                  }
                />
                {separate && (
                  <IssuanceFields
                    path={key}
                    label={label}
                    value={separate}
                    onChange={(value) => update(key, value)}
                  />
                )}
              </Stack>
            );
          })}
        </Stack>
      </ProgressiveFieldGroup>
      <ProgressiveFieldGroup
        {...section('notificaciones', { accent: 'info.main' })}
        title="Notificaciones y persona autorizada"
      >
        <Fields
          path="filing"
          values={filing}
          onChange={updateFiling}
          fields={[
            [
              'email',
              'Correo de notificaciones',
              { ...required, ...wide, type: 'email' },
            ],
            [
              'authorizedName',
              'Persona autorizada para recibir notificaciones (opcional)',
            ],
            ['authorizedIdentity', 'Documento de la persona autorizada'],
          ]}
        />
      </ProgressiveFieldGroup>
      <ProgressiveFieldGroup
        {...section('terceros', { accent: 'warning.main' })}
        title="Terceros interesados"
      >
        <Stack spacing={1.5}>
          <Fields
            path="filing"
            values={filing}
            onChange={updateFiling}
            fields={[
              [
                'hasInterestedParties',
                '¿Existen terceros interesados?',
                { ...required, options: yesNo },
              ],
            ]}
          />
          {filing.hasInterestedParties === 'yes' && (
            <>
              {filing.interestedParties.map((party, index) => {
                const replace = (value) =>
                  updateFiling({
                    ...filing,
                    interestedParties: replaceEntry(
                      filing.interestedParties,
                      value
                    ),
                  });
                return (
                  <Entry
                    key={party.id}
                    title={`Tercero interesado ${index + 1}`}
                    onRemove={() =>
                      updateFiling({
                        ...filing,
                        interestedParties: removeEntry(
                          filing.interestedParties,
                          party.id
                        ),
                      })
                    }
                  >
                    <Fields
                      path={`filing.interestedParties.${party.id}`}
                      values={party}
                      onChange={replace}
                      fields={[
                        ['name', 'Nombre completo', required],
                        [
                          'email',
                          'Correo de notificaciones',
                          { ...required, type: 'email' },
                        ],
                      ]}
                    />
                    <PlaceFields
                      path={`filing.interestedParties.${party.id}.domicile`}
                      label="Domicilio"
                      value={party.domicile}
                      onChange={(domicile) => replace({ ...party, domicile })}
                    />
                  </Entry>
                );
              })}
              <Button
                type="button"
                variant="outlined"
                sx={{ alignSelf: 'flex-start' }}
                disabled={filing.interestedParties.length >= 40}
                onClick={() =>
                  updateFiling({
                    ...filing,
                    interestedParties: [
                      ...filing.interestedParties,
                      {
                        id: crypto.randomUUID(),
                        name: '',
                        email: '',
                        domicile: emptyChurchPlace(),
                      },
                    ],
                  })
                }
              >
                Agregar tercero interesado
              </Button>
            </>
          )}
        </Stack>
      </ProgressiveFieldGroup>
      <ProgressiveFieldGroup
        {...section('presentacion', { accent: 'success.main' })}
        title="Presentación y anexos"
      >
        <Stack>
          <Choice
            label="El representante legal presentará la solicitud personalmente"
            value={filing.inPerson}
            onChange={(inPerson) => updateFiling({ ...filing, inPerson })}
          />
          <Choice
            label="Adjuntar la constancia de nómina al expediente"
            value={filing.includeRoster}
            onChange={(includeRoster) =>
              updateFiling({ ...filing, includeRoster })
            }
          />
          <Fields
            path="filing"
            values={filing}
            onChange={updateFiling}
            fields={[
              [
                'correctionReference',
                'Referencia de prevención a subsanar (opcional)',
                wide,
              ],
            ]}
          />
        </Stack>
      </ProgressiveFieldGroup>
      <ProgressiveFieldGroup
        {...section('firmas', {
          description:
            'Indique a quién conoce personalmente el notario y qué firmas fueron reconocidas ante él.',
        })}
        title="Identificación notarial"
      >
        <Stack>
          {signers.map((member) => (
            <Choice
              key={member.id}
              label={`El notario conoce a ${member.name}`}
              value={member.knownByNotary}
              onChange={(knownByNotary) =>
                update(
                  'members',
                  replaceEntry(members, { ...member, knownByNotary })
                )
              }
            />
          ))}
          {[
            ...(!filing.inPerson
              ? [['requestRecognized', 'Firma reconocida en la solicitud']]
              : []),
            ['certificateRecognized', 'Firma reconocida en la certificación'],
            ['rosterRecognized', 'Firma reconocida en la constancia de nómina'],
          ].map(([field, label]) => (
            <Choice
              key={field}
              label={label}
              value={filing[field]}
              onChange={(value) => updateFiling({ ...filing, [field]: value })}
            />
          ))}
        </Stack>
      </ProgressiveFieldGroup>
    </>
  );
}
