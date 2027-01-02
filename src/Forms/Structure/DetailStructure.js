import CarSaleDraftFields from './CarSaleDraftFields';
import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { DataTerritorialDivision } from '../../Data/DataTerritorialDivision';
import { DetailValidationSchema } from '../Validations/DetailValidationSchema';
import {
  countFieldErrors,
  fieldsAreComplete,
  FormActions,
  FormHeading,
  ProgressiveFieldGroup,
} from './FormScaffold';
import { currentTimeValue, todayValue } from '../../Functions/DateTimeValues';
import { formatDate } from '../../Functions/DateFormat';
import DateField from './DateField';

const fieldProps = (name, values, touched, errors) => ({
  error: Boolean(touched[name] && errors[name]),
  helperText: touched[name] && errors[name],
  name,
  value: values[name],
  fullWidth: true,
});

const formatCurrency = (value) => {
  const [integer = '', cents] = String(value ?? '').split('.');
  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return cents === undefined
    ? formattedInteger
    : `${formattedInteger}.${cents}`;
};

const cleanCurrency = (value) => {
  const withoutSeparators = value.replace(/,/g, '').replace(/[^\d.]/g, '');
  const [integer = '', ...decimalParts] = withoutSeparators.split('.');
  if (!decimalParts.length) {
    return integer;
  }
  return `${integer || '0'}.${decimalParts.join('').slice(0, 2)}`;
};

const detailSummary = (values) => [
  {
    label: 'Precio',
    value: values.precio && `$${formatCurrency(values.precio)}`,
  },
  { label: 'Firma', value: formatDate(values.fecha_firma) },
  { label: 'Lugar', value: values.domicilio || values.municipio },
];

const signingFields = [
  'departamento',
  'municipio',
  'domicilio',
  'fecha_firma',
  'hora_firma',
];

const DetailStructure = ({
  data,
  title,
  buttons,
  submitAction,
  onDraftChange,
  hasEdits,
  draftField,
}) => {
  const [initialValues] = useState(data);
  const [activeGroup, setActiveGroup] = useState('conditions');

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={submitAction}
      validationSchema={Yup.object().shape(DetailValidationSchema)}
    >
      {({
        values,
        touched,
        errors,
        handleChange,
        handleBlur,
        handleSubmit,
        submitCount,
        setFieldValue,
      }) => (
        <form onSubmit={handleSubmit} noValidate>
          <CarSaleDraftFields
            onChange={onDraftChange}
            field={draftField}
            hasEdits={hasEdits}
          />
          <FormHeading
            title={title}
            description="Complete las condiciones de venta, el lugar y la hora de firma, y las preguntas sobre identificación."
            eyebrow="Cierre del documento"
            summary={detailSummary(values)}
          />
          <ProgressiveFieldGroup
            id="conditions"
            title="Condiciones de la venta"
            accent="accent.sage"
            complete={fieldsAreComplete(values, ['precio', 'calidad_de'])}
            errorCount={countFieldErrors(
              errors,
              ['precio', 'calidad_de'],
              touched,
              submitCount > 0
            )}
            expanded={activeGroup === 'conditions'}
            onSelect={setActiveGroup}
          >
            <Grid container spacing={2}>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <TextField
                  {...fieldProps('precio', values, touched, errors)}
                  slotProps={{
                    htmlInput: { inputMode: 'decimal' },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">$</InputAdornment>
                      ),
                    },
                  }}
                  label="Precio de venta"
                  onBlur={handleBlur}
                  onChange={(event) =>
                    setFieldValue('precio', cleanCurrency(event.target.value))
                  }
                  placeholder="0.00"
                  type="text"
                  value={formatCurrency(values.precio)}
                />
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <TextField
                  {...fieldProps('calidad_de', values, touched, errors)}
                  label="Calidad de entrega"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  select
                >
                  <MenuItem value="Propiedad">Propiedad</MenuItem>
                  <MenuItem value="Prenda">Prenda</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            id="signing"
            title="Lugar y momento de firma"
            description="Seleccione municipio y distrito según la reorganización territorial vigente."
            accent="accent.teal"
            complete={fieldsAreComplete(values, signingFields)}
            errorCount={countFieldErrors(
              errors,
              signingFields,
              touched,
              submitCount > 0
            )}
            expanded={activeGroup === 'signing'}
            onSelect={setActiveGroup}
          >
            <Grid container spacing={2}>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <TextField
                  {...fieldProps('departamento', values, touched, errors)}
                  label="Departamento"
                  onBlur={handleBlur}
                  onChange={(event) => {
                    handleChange(event);
                    setFieldValue('municipio', '');
                    setFieldValue('domicilio', '');
                  }}
                  select
                >
                  {Object.keys(DataTerritorialDivision).map((option) => (
                    <MenuItem value={option} key={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <TextField
                  {...fieldProps('municipio', values, touched, errors)}
                  disabled={!values.departamento}
                  label="Municipio"
                  onBlur={handleBlur}
                  onChange={(event) => {
                    handleChange(event);
                    setFieldValue('domicilio', '');
                  }}
                  select
                >
                  {Object.keys(
                    DataTerritorialDivision[values.departamento] || {}
                  ).map((option) => (
                    <MenuItem value={option} key={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <TextField
                  {...fieldProps('domicilio', values, touched, errors)}
                  disabled={!values.municipio}
                  label="Distrito"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  select
                >
                  {(
                    DataTerritorialDivision[values.departamento]?.[
                      values.municipio
                    ] || []
                  ).map((option) => (
                    <MenuItem value={option} key={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <Grid container spacing={1}>
                  <Grid size="grow">
                    <DateField
                      {...fieldProps('fecha_firma', values, touched, errors)}
                      label="Fecha de firma"
                      preserveIncomplete
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid size="auto">
                    <Button
                      onClick={() => setFieldValue('fecha_firma', todayValue())}
                      sx={{ height: '100%' }}
                      variant="outlined"
                    >
                      Hoy
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <Grid container spacing={1}>
                  <Grid size="grow">
                    <TextField
                      {...fieldProps('hora_firma', values, touched, errors)}
                      helperText={
                        (touched.hora_firma && errors.hora_firma) ||
                        'Formato de 24 horas. 10:00 de la mañana se escribe 10:00; 2:00 de la tarde, 14:00.'
                      }
                      slotProps={{
                        htmlInput: { inputMode: 'numeric', maxLength: 5 },
                      }}
                      label="Hora de firma (HH:MM)"
                      onBlur={handleBlur}
                      onChange={(event) => {
                        const digits = event.target.value
                          .replace(/\D/g, '')
                          .slice(0, 4);
                        setFieldValue(
                          'hora_firma',
                          digits.length > 2
                            ? `${digits.slice(0, 2)}:${digits.slice(2)}`
                            : digits
                        );
                      }}
                      placeholder="10:00"
                    />
                  </Grid>
                  <Grid size="auto">
                    <Button
                      onClick={() =>
                        setFieldValue('hora_firma', currentTimeValue())
                      }
                      sx={{ height: '100%' }}
                      variant="outlined"
                    >
                      Ahora
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            id="knowledge"
            title="Identificación ante el notario"
            description="Responda si el notario conoce personalmente al vendedor y al comprador."
            accent="primary.main"
            complete={fieldsAreComplete(values, [
              'identifica_vendedor',
              'identifica_comprador',
            ])}
            errorCount={countFieldErrors(
              errors,
              ['identifica_vendedor', 'identifica_comprador'],
              touched,
              submitCount > 0
            )}
            expanded={activeGroup === 'knowledge'}
            onSelect={setActiveGroup}
          >
            <Grid container spacing={2}>
              {[
                [
                  'identifica_vendedor',
                  '¿El notario conoce personalmente al vendedor?',
                ],
                [
                  'identifica_comprador',
                  '¿El notario conoce personalmente al comprador?',
                ],
              ].map(([field, question]) => (
                <Grid key={field} size={{ xs: 12, sm: 6 }}>
                  <FormControl
                    component="fieldset"
                    required
                    error={Boolean(touched[field] && errors[field])}
                  >
                    <FormLabel component="legend">{question}</FormLabel>
                    <RadioGroup
                      name={field}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      row
                      value={values[field] || ''}
                    >
                      <FormControlLabel
                        value="Sí"
                        control={<Radio />}
                        label="Sí"
                      />
                      <FormControlLabel
                        value="No"
                        control={<Radio />}
                        label="No"
                      />
                    </RadioGroup>
                    {touched[field] && errors[field] && (
                      <FormHelperText>{errors[field]}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>
              ))}
            </Grid>
          </ProgressiveFieldGroup>
          {submitCount > 0 && Object.keys(errors).length > 0 && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Abra las secciones marcadas «Revisar» y corrija los campos
              indicados para continuar.
            </Alert>
          )}
          <FormActions buttons={buttons} />
        </form>
      )}
    </Formik>
  );
};

export default DetailStructure;
