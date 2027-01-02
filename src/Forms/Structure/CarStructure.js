import CarSaleDraftFields from './CarSaleDraftFields';
import React, { useState } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { normalizeCatalogText } from '../../Functions/CatalogText';
import { CarValidationSchema } from '../Validations/CarValidationSchema';
import {
  countFieldErrors,
  fieldsAreComplete,
  FormActions,
  FormHeading,
  ProgressiveFieldGroup,
} from './FormScaffold';

const fieldProps = (name, values, touched, errors) => ({
  error: Boolean(touched[name] && errors[name]),
  helperText: touched[name] && errors[name],
  name,
  value: values[name],
  fullWidth: true,
});

const autocompleteField = (
  name,
  label,
  options,
  values,
  touched,
  errors,
  handleBlur,
  setFieldValue
) => (
  <Autocomplete
    freeSolo
    inputValue={values[name] || ''}
    onChange={(event, newValue) => {
      setFieldValue(name, newValue || '');
    }}
    onInputChange={(event, newInputValue) => {
      setFieldValue(name, newInputValue);
    }}
    options={options}
    renderInput={(params) => (
      <TextField
        {...params}
        error={Boolean(touched[name] && errors[name])}
        fullWidth
        helperText={touched[name] && errors[name]}
        label={label}
        name={name}
        onBlur={(event) => {
          handleBlur(event);
          setFieldValue(name, normalizeCatalogText(event.target.value));
        }}
      />
    )}
  />
);

const getModelOptions = (brand, options) => {
  const matchingBrand = Object.keys(options.modelsByBrand || {}).find(
    (savedBrand) => savedBrand.toLocaleLowerCase() === brand.toLocaleLowerCase()
  );

  return matchingBrand
    ? options.modelsByBrand[matchingBrand]
    : options.models || [];
};

const vehicleClassOptions = [
  'Automóvil',
  'Motocicleta',
  'Pick up',
  'Camión liviano',
  'Camión pesado',
];
const vehicleTypeOptions = [
  'Sedán',
  'Hatchback',
  'Microbús',
  'Panel',
  'Furgón',
  'Cabezal',
];
const motorcycleTypeOptions = [
  'Urbana',
  'Deportiva',
  'Scooter',
  'Todo terreno',
];

const capacityUnitForClass = (vehicleClass) =>
  vehicleClass.toLocaleLowerCase().startsWith('camión') ||
  vehicleClass.toLocaleLowerCase() === 'pick up'
    ? 'TON'
    : 'ASS';

const isHeavyTruck = (vehicleClass) =>
  vehicleClass?.toLocaleLowerCase() === 'camión pesado';

const factoryYear = (value) => String(value || '').match(/^\d{4}/)?.[0] || '';

const carSummary = (values) => [
  { label: 'Placa', value: values.placa },
  {
    label: 'Vehículo',
    value: [values.marca, values.modelo].filter(Boolean).join(' '),
  },
  { label: 'Color', value: values.color },
];

const identificationFields = ['placa', 'fabricado', 'marca', 'modelo'];
const classificationFields = ['clase', 'tipo', 'color', 'dominio'];
const registrationFields = ['num_motor', 'num_chasis', 'num_vin'];

const CarStructure = ({
  data,
  title,
  buttons,
  submitAction,
  onDraftChange,
  hasEdits,
  draftField,
  error = '',
  options = {
    colors: [],
    brands: [],
    models: [],
    modelsByBrand: {},
  },
}) => {
  const [initialValues] = useState(() => ({
    ...data,
    fabricado: factoryYear(data.fabricado),
    ...Object.fromEntries(
      registrationFields.map((field) => [
        field,
        String(data[field] ?? '').toUpperCase(),
      ])
    ),
  }));
  const [activeGroup, setActiveGroup] = useState('identification');
  const [notAvailable, setNotAvailable] = useState({
    motor: initialValues.num_motor === 'N/T',
    chasis: initialValues.num_chasis === 'N/T',
    vin: initialValues.num_vin === 'N/T',
  });

  const toggleNumber = (key, field, checked, setFieldValue) => {
    setNotAvailable((current) => ({ ...current, [key]: checked }));
    setFieldValue(field, checked ? 'N/T' : '');
  };

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={submitAction}
      validationSchema={Yup.object().shape(CarValidationSchema)}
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
            description="Use la tarjeta de circulación y complete las secciones marcadas «Por completar»."
            eyebrow="Datos del vehículo"
            summary={carSummary(values)}
          />
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}
          <ProgressiveFieldGroup
            id="identification"
            title="Identificación del vehículo"
            accent="accent.teal"
            complete={fieldsAreComplete(values, identificationFields)}
            errorCount={countFieldErrors(
              errors,
              identificationFields,
              touched,
              submitCount > 0
            )}
            expanded={activeGroup === 'identification'}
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
                  {...fieldProps('placa', values, touched, errors)}
                  label="Placa"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  placeholder="P-123456"
                />
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <TextField
                  {...fieldProps('fabricado', values, touched, errors)}
                  slotProps={{
                    htmlInput: { inputMode: 'numeric', maxLength: 4 },
                  }}
                  label="Año de fabricación"
                  onBlur={handleBlur}
                  onChange={(event) => {
                    setFieldValue(
                      'fabricado',
                      event.target.value.replace(/\D/g, '').slice(0, 4)
                    );
                  }}
                  placeholder="2020"
                />
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                {autocompleteField(
                  'marca',
                  'Marca',
                  options.brands || [],
                  values,
                  touched,
                  errors,
                  handleBlur,
                  setFieldValue
                )}
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                {autocompleteField(
                  'modelo',
                  'Modelo',
                  getModelOptions(values.marca || '', options),
                  values,
                  touched,
                  errors,
                  handleBlur,
                  setFieldValue
                )}
              </Grid>
            </Grid>
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            id="classification"
            title="Clasificación y propiedad"
            accent="accent.ochre"
            complete={fieldsAreComplete(values, classificationFields)}
            errorCount={countFieldErrors(
              errors,
              classificationFields,
              touched,
              submitCount > 0
            )}
            expanded={activeGroup === 'classification'}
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
                  {...fieldProps('clase', values, touched, errors)}
                  label="Clase"
                  onBlur={handleBlur}
                  onChange={(event) => {
                    const vehicleClass = event.target.value;
                    setFieldValue('clase', vehicleClass);
                    setFieldValue(
                      'unidad_capacidad',
                      capacityUnitForClass(vehicleClass)
                    );
                  }}
                  select
                >
                  {vehicleClassOptions.map((vehicleClass) => (
                    <MenuItem key={vehicleClass} value={vehicleClass}>
                      {vehicleClass}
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
                {autocompleteField(
                  'tipo',
                  'Tipo',
                  values.clase === 'Motocicleta'
                    ? motorcycleTypeOptions
                    : vehicleTypeOptions,
                  values,
                  touched,
                  errors,
                  handleBlur,
                  setFieldValue
                )}
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                {autocompleteField(
                  'color',
                  'Color',
                  options.colors || [],
                  values,
                  touched,
                  errors,
                  handleBlur,
                  setFieldValue
                )}
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <TextField
                  {...fieldProps('dominio', values, touched, errors)}
                  label="Dominio"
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
            id="capacity"
            title="Capacidad del vehículo"
            description={
              isHeavyTruck(values.clase)
                ? 'Complete las capacidades y características exclusivas del camión pesado.'
                : 'Indique la capacidad y la unidad registradas para el vehículo.'
            }
            accent="accent.sage"
            complete={fieldsAreComplete(
              values,
              isHeavyTruck(values.clase)
                ? ['tara', 'tipo_capacidad', 'cap_carga', 'cap_maxima']
                : ['capacidad', 'unidad_capacidad']
            )}
            errorCount={countFieldErrors(
              errors,
              isHeavyTruck(values.clase)
                ? ['ejes', 'tara', 'tipo_capacidad', 'cap_carga', 'cap_maxima']
                : ['capacidad', 'unidad_capacidad'],
              touched,
              submitCount > 0
            )}
            expanded={activeGroup === 'capacity'}
            onSelect={setActiveGroup}
          >
            <Grid container spacing={2}>
              {!isHeavyTruck(values.clase) && (
                <Grid
                  size={{
                    xs: 12,
                    sm: 6,
                  }}
                >
                  <TextField
                    {...fieldProps('capacidad', values, touched, errors)}
                    slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
                    label="Capacidad"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder={
                      values.unidad_capacidad === 'TON' ? '2.00' : '5.00'
                    }
                    type="number"
                  />
                </Grid>
              )}
              {!isHeavyTruck(values.clase) && (
                <Grid
                  size={{
                    xs: 12,
                    sm: 6,
                  }}
                >
                  <TextField
                    {...fieldProps('unidad_capacidad', values, touched, errors)}
                    label="Unidad"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    select
                  >
                    <MenuItem value="ASS">ASS (asientos)</MenuItem>
                    <MenuItem value="TON">TON (toneladas)</MenuItem>
                  </TextField>
                </Grid>
              )}
              {isHeavyTruck(values.clase) && (
                <>
                  {[
                    ['ejes', 'Número de ejes (opcional)', 'text'],
                    ['tara', 'Tara', 'number'],
                    ['tipo_capacidad', 'Tipo de capacidad', 'text'],
                    ['cap_carga', 'Capacidad de carga', 'number'],
                    ['cap_maxima', 'Capacidad máxima', 'number'],
                  ].map(([field, label, type]) => (
                    <Grid
                      key={field}
                      size={{
                        xs: 12,
                        sm: 4,
                      }}
                    >
                      <TextField
                        {...fieldProps(field, values, touched, errors)}
                        slotProps={{
                          htmlInput:
                            field === 'ejes'
                              ? { inputMode: 'numeric' }
                              : type === 'number'
                                ? { min: 0 }
                                : undefined,
                        }}
                        label={label}
                        helperText={
                          (touched[field] && errors[field]) ||
                          (field === 'ejes'
                            ? 'Cantidad de ejes. Ej. 2.'
                            : undefined)
                        }
                        onBlur={handleBlur}
                        onChange={handleChange}
                        type={type}
                      />
                    </Grid>
                  ))}
                </>
              )}
            </Grid>
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            id="traction"
            title="Tracción"
            description="Dato opcional de la tarjeta de circulación. Ej. 4x2, 4x4 o 6x4."
            expanded={activeGroup === 'traction'}
            onSelect={setActiveGroup}
            complete={Boolean(values.traccion)}
            errorCount={countFieldErrors(
              errors,
              ['traccion'],
              touched,
              submitCount > 0
            )}
            optional
          >
            <TextField
              {...fieldProps('traccion', values, touched, errors)}
              label="Tracción (opcional)"
              onBlur={handleBlur}
              onChange={(event) =>
                setFieldValue('traccion', event.target.value.toLowerCase())
              }
              placeholder="4x2"
            />
          </ProgressiveFieldGroup>
          <ProgressiveFieldGroup
            id="registration"
            title="Números registrales"
            description="Marque “No consta” únicamente cuando el dato no aparezca en la documentación."
            accent="accent.bronze"
            complete={fieldsAreComplete(values, registrationFields)}
            errorCount={countFieldErrors(
              errors,
              registrationFields,
              touched,
              submitCount > 0
            )}
            expanded={activeGroup === 'registration'}
            onSelect={setActiveGroup}
          >
            <Grid container spacing={2}>
              {[
                ['motor', 'num_motor', 'Número de motor'],
                ['chasis', 'num_chasis', 'Número de chasis'],
                ['vin', 'num_vin', 'Número VIN'],
              ].map(([key, field, label]) => (
                <Grid key={field} size={12}>
                  <Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
                    <Grid
                      size={{
                        xs: 12,
                        sm: 'grow',
                      }}
                    >
                      <TextField
                        {...fieldProps(field, values, touched, errors)}
                        disabled={notAvailable[key]}
                        label={label}
                        onBlur={handleBlur}
                        onChange={(event) =>
                          setFieldValue(field, event.target.value.toUpperCase())
                        }
                      />
                    </Grid>
                    <Grid
                      size={{
                        xs: 12,
                        sm: 'auto',
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={notAvailable[key]}
                            onChange={(event) =>
                              toggleNumber(
                                key,
                                field,
                                event.target.checked,
                                setFieldValue
                              )
                            }
                          />
                        }
                        label="No consta"
                      />
                    </Grid>
                  </Grid>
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

export default CarStructure;
