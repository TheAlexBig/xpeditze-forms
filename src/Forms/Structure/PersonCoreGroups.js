import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import TextField from '@mui/material/TextField';
import { formatDui } from '../PersonMemory';
import DateField from './DateField';
import { ProgressiveFieldGroup } from './FormScaffold';
import SavedPersonSearch from './SavedPersonSearch';
import {
  PersonDocumentField,
  PersonOccupationField,
  PersonTerritoryFields,
} from './PersonFields';

export const DUI_IDENTITY_TYPE = 'Documento Único de Identidad';
const ALTERNATIVE_IDENTITY_TYPES = ['Pasaporte', 'Carné de residente'];
const identityFields = ['nombre', 'apellido', 'fecha_nacimiento', 'genero'];
const documentFields = ['documento', 'departamento', 'municipio', 'domicilio'];

export const usesDuiIdentity = (identityType) =>
  identityType === DUI_IDENTITY_TYPE;

export const formatIdentityDocument = (
  value,
  identityType,
  allowAlternativeIdentity = false
) =>
  !allowAlternativeIdentity || usesDuiIdentity(identityType)
    ? formatDui(value)
    : value;

const complete = (values, fields) =>
  fields.every((field) => {
    const value = values[field];
    return value !== undefined && value !== null && String(value).trim() !== '';
  });

export default function PersonCoreGroups({
  values,
  people = [],
  occupations = [],
  activeGroup,
  onSelectGroup,
  onChange,
  onBlur,
  onLoadPerson,
  getError = () => '',
  allowAlternativeIdentity = false,
  preserveIncompleteDate = false,
}) {
  const identityType = allowAlternativeIdentity
    ? values.identityType
    : DUI_IDENTITY_TYPE;
  const usesDui = !allowAlternativeIdentity || usesDuiIdentity(identityType);
  const alternativeSelection = ALTERNATIVE_IDENTITY_TYPES.includes(identityType)
    ? identityType
    : 'OTHER';
  const territoryNames = {
    department: 'departamento',
    municipality: 'municipio',
    district: 'domicilio',
  };
  const errorCount = (fields) =>
    fields.filter((field) => Boolean(getError(field))).length;
  const fieldProps = (name) => ({
    error: Boolean(getError(name)),
    helperText: getError(name),
    name,
    value: values[name] ?? '',
    fullWidth: true,
  });

  return (
    <>
      {people.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <SavedPersonSearch
            people={people}
            onLoad={(person) => {
              onLoadPerson(person);
              onSelectGroup('identity');
            }}
          />
        </Box>
      )}

      <ProgressiveFieldGroup
        id="identity"
        title="Identidad personal"
        accent="accent.teal"
        complete={complete(values, identityFields)}
        errorCount={errorCount(identityFields)}
        expanded={activeGroup === 'identity'}
        onSelect={onSelectGroup}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              {...fieldProps('nombre')}
              label="Nombres"
              onBlur={onBlur}
              onChange={(event) => onChange('nombre', event.target.value)}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              {...fieldProps('apellido')}
              label="Apellidos"
              onBlur={onBlur}
              onChange={(event) => onChange('apellido', event.target.value)}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DateField
              {...fieldProps('fecha_nacimiento')}
              label="Fecha de nacimiento"
              preserveIncomplete={preserveIncompleteDate}
              onBlur={onBlur}
              onChange={(event) =>
                onChange('fecha_nacimiento', event.target.value)
              }
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              {...fieldProps('genero')}
              label="Género"
              onBlur={onBlur}
              onChange={(event) => onChange('genero', event.target.value)}
              required
              select
            >
              <MenuItem value="Femenino">Femenino</MenuItem>
              <MenuItem value="Masculino">Masculino</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </ProgressiveFieldGroup>

      <ProgressiveFieldGroup
        id="documents"
        title="Documentos y domicilio"
        description={
          allowAlternativeIdentity
            ? 'Seleccione la identificación y registre el domicilio vigente.'
            : 'El DUI y la división territorial vigente se incorporarán al contrato.'
        }
        accent="accent.bronze"
        complete={
          complete(values, documentFields) &&
          (!allowAlternativeIdentity || Boolean(identityType))
        }
        errorCount={errorCount([
          ...documentFields,
          ...(allowAlternativeIdentity ? ['identityType'] : []),
        ])}
        expanded={activeGroup === 'documents'}
        onSelect={onSelectGroup}
      >
        <Grid container spacing={2}>
          {allowAlternativeIdentity && (
            <Grid size={12}>
              <FormControl>
                <FormLabel id="uses-dui-label">
                  ¿Usará DUI como documento de identificación?
                </FormLabel>
                <RadioGroup
                  aria-labelledby="uses-dui-label"
                  row
                  value={usesDui ? 'yes' : 'no'}
                  onChange={(event) => {
                    onChange(
                      'identityType',
                      event.target.value === 'yes' ? DUI_IDENTITY_TYPE : ''
                    );
                    onChange('documento', '');
                  }}
                >
                  <FormControlLabel
                    control={<Radio />}
                    label="Sí"
                    value="yes"
                  />
                  <FormControlLabel control={<Radio />} label="No" value="no" />
                </RadioGroup>
              </FormControl>
            </Grid>
          )}
          {allowAlternativeIdentity && !usesDui && (
            <>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  error={
                    alternativeSelection !== 'OTHER' &&
                    Boolean(getError('identityType'))
                  }
                  fullWidth
                  helperText={
                    alternativeSelection !== 'OTHER'
                      ? getError('identityType')
                      : ''
                  }
                  label="Tipo de identificación"
                  onChange={(event) => {
                    onChange(
                      'identityType',
                      event.target.value === 'OTHER' ? '' : event.target.value
                    );
                    onChange('documento', '');
                  }}
                  required
                  select
                  value={alternativeSelection}
                >
                  {ALTERNATIVE_IDENTITY_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                  <MenuItem value="OTHER">Otro</MenuItem>
                </TextField>
              </Grid>
              {alternativeSelection === 'OTHER' && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    error={Boolean(getError('identityType'))}
                    fullWidth
                    helperText={getError('identityType')}
                    label="Nombre del tipo de identificación"
                    onChange={(event) =>
                      onChange('identityType', event.target.value)
                    }
                    required
                    value={identityType || ''}
                  />
                </Grid>
              )}
            </>
          )}
          <Grid size={{ xs: 12, sm: 6 }}>
            <PersonDocumentField
              {...fieldProps('documento')}
              usesDui={usesDui}
              identityType={identityType}
              onBlur={onBlur}
              onChange={(value) => onChange('documento', value)}
            />
          </Grid>
          <PersonTerritoryFields
            place={{
              department: values.departamento,
              municipality: values.municipio,
              district: values.domicilio,
            }}
            fieldProps={(field) => ({
              ...fieldProps(territoryNames[field]),
              onBlur,
            })}
            onChange={(field, value) => {
              onChange(territoryNames[field], value);
              if (field === 'department') onChange('municipio', '');
              if (field !== 'district') onChange('domicilio', '');
            }}
          />
        </Grid>
      </ProgressiveFieldGroup>

      <ProgressiveFieldGroup
        id="activity"
        title="Actividad"
        accent="accent.ochre"
        complete={complete(values, ['oficio'])}
        errorCount={errorCount(['oficio'])}
        expanded={activeGroup === 'activity'}
        onSelect={onSelectGroup}
      >
        <PersonOccupationField
          value={values.oficio}
          people={people}
          occupations={occupations}
          error={Boolean(getError('oficio'))}
          helperText={getError('oficio')}
          name="oficio"
          onBlur={onBlur}
          onChange={(value) => onChange('oficio', value)}
        />
      </ProgressiveFieldGroup>
    </>
  );
}
