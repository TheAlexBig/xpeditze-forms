import Autocomplete from '@mui/material/Autocomplete';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { DataTerritorialDivision } from '../../Data/DataTerritorialDivision';
import { formatDui } from '../PersonMemory';

export function PersonDocumentField({
  usesDui,
  identityType,
  onChange,
  ...props
}) {
  return (
    <TextField
      fullWidth
      required
      label={usesDui ? 'DUI' : `Número de ${identityType || 'identificación'}`}
      onChange={(event) =>
        onChange(usesDui ? formatDui(event.target.value) : event.target.value)
      }
      placeholder={usesDui ? '00000000-0' : ''}
      slotProps={{
        htmlInput: usesDui
          ? { inputMode: 'numeric', maxLength: 10 }
          : undefined,
      }}
      {...props}
    />
  );
}

export function PersonTerritoryFields({
  place,
  onChange,
  fieldProps = () => ({}),
  columns = 6,
}) {
  const territories = DataTerritorialDivision[place.department] || {};
  const fields = [
    ['department', 'Departamento', Object.keys(DataTerritorialDivision), false],
    ['municipality', 'Municipio', Object.keys(territories), !place.department],
    [
      'district',
      'Distrito',
      territories[place.municipality] || [],
      !place.municipality,
    ],
  ];
  return fields.map(([field, label, options, disabled]) => (
    <Grid key={field} size={{ xs: 12, sm: columns }}>
      <TextField
        fullWidth
        required
        select
        label={label}
        value={place[field] ?? ''}
        disabled={disabled}
        onChange={(event) => onChange(field, event.target.value)}
        {...fieldProps(field)}
      >
        {options.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    </Grid>
  ));
}

export function PersonOccupationField({
  value,
  people = [],
  occupations = [],
  onChange,
  ...props
}) {
  const options = occupations.length
    ? occupations
    : [...new Set(people.map((person) => person.oficio).filter(Boolean))];
  return (
    <Autocomplete
      freeSolo
      inputValue={value || ''}
      options={options}
      onChange={(_, option) => onChange(option || '')}
      onInputChange={(_, input) => onChange(input)}
      renderInput={(params) => (
        <TextField
          {...params}
          fullWidth
          required
          label="Oficio o profesión"
          {...props}
        />
      )}
    />
  );
}
