import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { DataTerritorialDivision } from '../../Data/DataTerritorialDivision';
import {
  countFieldErrors,
  fieldsAreComplete,
  FormActions,
  FormHeading,
  ProgressiveFieldGroup,
} from './FormScaffold';
import { workflowButtons } from '../FormButtons';
import { calculateMutualPreview } from '../MutualFinancialPreview';
import MutualPaymentPlanSummary from './MutualPaymentPlanSummary';
import MutualCustomScheduleFields from './MutualCustomScheduleFields';
import { currentTimeValue, todayValue } from '../../Functions/DateTimeValues';
import DateField from './DateField';

const instruments = [
  {
    value: 'PRIVATE_AUTHENTICATED',
    label: 'Documento privado autenticado',
    description:
      'Las partes firman un contrato privado y el notario autentica las firmas.',
  },
  {
    value: 'PUBLIC_DEED',
    label: 'Escritura pública',
    description: 'El notario incorpora el mutuo a su protocolo.',
  },
];

const required = 'Campo requerido';
const schema = Yup.object({
  amount: Yup.number().positive('Debe ser mayor que cero').required(required),
  paymentScheduleMode: Yup.string().required(required),
  termMode: Yup.string().when('paymentScheduleMode', {
    is: 'CALCULATED',
    then: (value) => value.required(required),
  }),
  termQuantity: Yup.number().when(['paymentScheduleMode', 'termMode'], {
    is: (schedule, mode) => schedule === 'CALCULATED' && mode === 'DURATION',
    then: (value) => value.integer().positive().required(required),
  }),
  termUnit: Yup.string().when(['paymentScheduleMode', 'termMode'], {
    is: (schedule, mode) => schedule === 'CALCULATED' && mode === 'DURATION',
    then: (value) => value.required(required),
  }),
  dueDate: Yup.string().when(['paymentScheduleMode', 'termMode'], {
    is: (schedule, mode) =>
      schedule === 'CALCULATED' && mode === 'SPECIFIC_DATE',
    then: (value) =>
      value
        .required(required)
        .test(
          'after-start',
          'Debe ser posterior a la fecha de firma',
          function validateDueDate(date) {
            return (
              !date ||
              !this.parent.signingDate ||
              date > this.parent.signingDate
            );
          }
        ),
  }),
  calculatedPaymentKind: Yup.string().when('paymentScheduleMode', {
    is: 'CALCULATED',
    then: (value) => value.required('Seleccione cómo se devolverá el préstamo'),
  }),
  installmentCount: Yup.number().when(
    ['paymentScheduleMode', 'calculatedPaymentKind'],
    {
      is: (schedule, kind) =>
        schedule === 'CALCULATED' && kind === 'INSTALLMENTS',
      then: (value) =>
        value.integer().min(2, 'Ingrese al menos dos pagos').required(required),
    }
  ),
  customInstallments: Yup.array().when('paymentScheduleMode', {
    is: 'CUSTOM',
    then: (value) =>
      value
        .of(
          Yup.object({
            date: Yup.string().required(required),
            capital: Yup.number()
              .positive('Debe ser mayor que cero')
              .required(required),
            interest: Yup.number()
              .min(0, 'No puede ser negativo')
              .required(required),
          })
        )
        .min(1, 'Agregue al menos una cuota'),
  }),
  paymentMethod: Yup.string().required(required),
  paymentBank: Yup.string().when('paymentMethod', {
    is: 'BANK_TRANSFER',
    then: (value) => value.required(required),
  }),
  paymentAccount: Yup.string().when('paymentMethod', {
    is: 'BANK_TRANSFER',
    then: (value) => value.required(required),
  }),
  paymentDetails: Yup.string().when('paymentMethod', {
    is: (value) => value && value !== 'BANK_TRANSFER',
    then: (value) => value.required(required),
  }),
  earlyPaymentTerms: Yup.string().when('allowsEarlyPayments', {
    is: true,
    then: (value) => value.required(required),
  }),
  fundsPurpose: Yup.string().required(required),
  instrumentType: Yup.string().required(required),
  guaranteeType: Yup.string().required(required),
  deedNumber: Yup.number().when('instrumentType', {
    is: 'PUBLIC_DEED',
    then: (value) => value.integer().positive().required(required),
  }),
  protocolBookNumber: Yup.number().when('instrumentType', {
    is: 'PUBLIC_DEED',
    then: (value) =>
      value
        .integer()
        .positive()
        .max(2147483647, 'Ingrese un número de libro válido')
        .required(required),
  }),
  guaranteeDetails: Yup.string().when('guaranteeType', {
    is: (value) => ['MOVABLE', 'MORTGAGE'].includes(value),
    then: (value) => value.required(required),
  }),
  pledgeValue: Yup.number().when('guaranteeType', {
    is: 'VEHICLE_PLEDGE',
    then: (value) =>
      value.positive('Debe ser mayor que cero').required(required),
  }),
  signingState: Yup.string().required(required),
  signingMunicipality: Yup.string().required(required),
  signingDistrict: Yup.string().required(required),
  signingDate: Yup.string().required(required),
  signingTime: Yup.string().required(required),
}).test('valid-payment-plan', '', function validatePaymentPlan(values) {
  const termReady =
    values?.paymentScheduleMode === 'CUSTOM'
      ? values.customInstallments?.length
      : values?.termMode === 'SPECIFIC_DATE'
        ? values.dueDate
        : values?.termQuantity && values?.termUnit;
  if (
    !values?.paymentScheduleMode ||
    !values.amount ||
    (values?.paymentScheduleMode !== 'CUSTOM' && !values?.installmentCount) ||
    !values?.signingDate ||
    !termReady
  ) {
    return true;
  }
  return (
    Boolean(calculateMutualPreview(values)) ||
    this.createError({
      path:
        values.paymentScheduleMode === 'CUSTOM'
          ? 'customInstallments'
          : 'installmentCount',
      message:
        values.paymentScheduleMode === 'CUSTOM'
          ? 'Revise fechas y montos; el capital debe sumar el monto mutuado'
          : 'Las cuotas no caben dentro del plazo seleccionado',
    })
  );
});

const field = (name, values, touched, errors) => ({
  fullWidth: true,
  name,
  value: values[name],
  error: Boolean(touched[name] && errors[name]),
  helperText: touched[name] && errors[name],
});

export default function MutualTermsStructure({
  data,
  onSubmit,
  onBack,
  goesToReview,
}) {
  const [activeGroup, setActiveGroup] = useState('capital');
  const instrumentId = useId();
  return (
    <Formik
      enableReinitialize
      initialValues={{
        ...data,
        calculatedPaymentKind:
          Number(data.installmentCount) === 1
            ? 'SINGLE'
            : Number(data.installmentCount) > 1
              ? 'INSTALLMENTS'
              : '',
      }}
      onSubmit={(formValues) => {
        const values = { ...formValues };
        delete values.calculatedPaymentKind;
        const preview = calculateMutualPreview(values);
        if (!preview) return;
        const unit = { DAYS: 'días', MONTHS: 'meses', YEARS: 'años' };
        onSubmit({
          ...values,
          dueDate: preview.dueDate,
          installmentAmount: String(preview.installmentAmount),
          term:
            values.paymentScheduleMode === 'CUSTOM'
              ? 'según las fechas individualmente pactadas'
              : values.termMode === 'SPECIFIC_DATE'
                ? 'que finaliza en la fecha pactada'
                : `${values.termQuantity} ${unit[values.termUnit]}`,
        });
      }}
      validationSchema={schema}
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
        setValues,
      }) => {
        const canPreview =
          values.paymentScheduleMode === 'CUSTOM' ||
          (values.paymentScheduleMode === 'CALCULATED' &&
            (values.calculatedPaymentKind === 'SINGLE' ||
              Number(values.installmentCount) >= 2));
        const preview = canPreview ? calculateMutualPreview(values) : null;
        const fieldError = (name) =>
          (submitCount > 0 || touched[name]) && errors[name];
        const planMessage =
          !values.amount || !values.signingDate
            ? 'Ingrese el monto del préstamo y la fecha de firma.'
            : !values.paymentScheduleMode
              ? 'Elija cómo se acordaron los pagos.'
              : values.paymentScheduleMode === 'CUSTOM'
                ? 'Ingrese las fechas, el capital y el interés de cada pago. El capital de los pagos debe sumar el monto del préstamo.'
                : 'Complete el vencimiento y la cantidad de pagos para ver el calendario.';
        return (
          <form onSubmit={handleSubmit} noValidate>
            <FormHeading
              eyebrow="Condiciones del crédito"
              title="Términos del mutuo"
              description="Indique cuánto se presta, cómo se devolverá y qué documento se firmará."
              summary={[
                { label: 'Monto', value: values.amount && `$${values.amount}` },
                {
                  label: 'Cuotas',
                  value: preview?.installments.length,
                },
              ]}
            />
            <ProgressiveFieldGroup
              id="capital"
              title="Monto y plan de pagos"
              complete={Boolean(preview)}
              errorCount={countFieldErrors(
                errors,
                [
                  'amount',
                  'signingDate',
                  'paymentScheduleMode',
                  'calculatedPaymentKind',
                  'customInstallments',
                  'termMode',
                  'termQuantity',
                  'termUnit',
                  'dueDate',
                  'installmentCount',
                ],
                touched,
                submitCount > 0
              )}
              expanded={activeGroup === 'capital'}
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
                    {...field('amount', values, touched, errors)}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">$</InputAdornment>
                        ),
                      },
                    }}
                    label="Monto del préstamo"
                    type="number"
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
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
                        {...field('signingDate', values, touched, errors)}
                        label="Fecha de firma"
                        error={Boolean(fieldError('signingDate'))}
                        helperText={
                          fieldError('signingDate') ||
                          'El calendario de pagos empieza en esta fecha.'
                        }
                        onBlur={handleBlur}
                        onChange={handleChange}
                      />
                    </Grid>
                    <Grid size="auto">
                      <Button
                        onClick={() =>
                          setFieldValue('signingDate', todayValue())
                        }
                        sx={{ height: '100%' }}
                        variant="outlined"
                      >
                        Hoy
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid size={12}>
                  <FormControl
                    component="fieldset"
                    error={Boolean(fieldError('paymentScheduleMode'))}
                  >
                    <FormLabel component="legend">Modalidad de pago</FormLabel>
                    <RadioGroup
                      name="paymentScheduleMode"
                      value={values.paymentScheduleMode}
                      onBlur={handleBlur}
                      onChange={(_, mode) =>
                        setValues((current) => ({
                          ...current,
                          paymentScheduleMode: mode,
                          customInstallments:
                            mode === 'CUSTOM' &&
                            !current.customInstallments.length
                              ? [{ date: '', capital: '', interest: '0' }]
                              : current.customInstallments,
                        }))
                      }
                    >
                      <FormControlLabel
                        value="CALCULATED"
                        control={<Radio />}
                        label="Calcular las cuotas con el plazo y el número de pagos"
                      />
                      <FormControlLabel
                        value="CUSTOM"
                        control={<Radio />}
                        label="Ingresar fechas y montos pactados"
                      />
                    </RadioGroup>
                    {fieldError('paymentScheduleMode') && (
                      <FormHelperText>
                        {errors.paymentScheduleMode}
                      </FormHelperText>
                    )}
                  </FormControl>
                </Grid>
                {values.paymentScheduleMode === 'CALCULATED' ? (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        {...field('termMode', values, touched, errors)}
                        label="Vencimiento del préstamo"
                        select
                        onChange={(event) => {
                          handleChange(event);
                          setFieldValue('dueDate', '');
                        }}
                        onBlur={handleBlur}
                      >
                        <MenuItem value="DURATION">
                          Al cumplirse un plazo desde la firma
                        </MenuItem>
                        <MenuItem value="SPECIFIC_DATE">
                          En una fecha pactada
                        </MenuItem>
                      </TextField>
                    </Grid>
                    {values.termMode === 'DURATION' ? (
                      <>
                        <Grid size={{ xs: 12, sm: 3 }}>
                          <TextField
                            {...field('termQuantity', values, touched, errors)}
                            label="Duración del plazo"
                            type="number"
                            onChange={handleChange}
                            onBlur={handleBlur}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 3 }}>
                          <TextField
                            {...field('termUnit', values, touched, errors)}
                            label="Unidad del plazo"
                            select
                            onChange={handleChange}
                            onBlur={handleBlur}
                          >
                            <MenuItem value="DAYS">Días</MenuItem>
                            <MenuItem value="MONTHS">Meses</MenuItem>
                            <MenuItem value="YEARS">Años</MenuItem>
                          </TextField>
                        </Grid>
                      </>
                    ) : (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <DateField
                          {...field('dueDate', values, touched, errors)}
                          inputProps={{ min: values.signingDate }}
                          label="Fecha de vencimiento"
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                      </Grid>
                    )}
                    <Grid size={12}>
                      <FormControl
                        component="fieldset"
                        error={Boolean(
                          fieldError('calculatedPaymentKind') ||
                          (values.calculatedPaymentKind === 'SINGLE' &&
                            fieldError('installmentCount'))
                        )}
                      >
                        <FormLabel component="legend">
                          Cantidad de pagos
                        </FormLabel>
                        <RadioGroup
                          name="calculatedPaymentKind"
                          value={values.calculatedPaymentKind}
                          onBlur={handleBlur}
                          onChange={(_, kind) =>
                            setValues((current) => ({
                              ...current,
                              calculatedPaymentKind: kind,
                              installmentCount: kind === 'SINGLE' ? '1' : '',
                            }))
                          }
                        >
                          <FormControlLabel
                            value="SINGLE"
                            control={<Radio />}
                            label="Un solo pago al vencimiento"
                          />
                          <FormControlLabel
                            value="INSTALLMENTS"
                            control={<Radio />}
                            label="Varias cuotas"
                          />
                        </RadioGroup>
                        {fieldError('calculatedPaymentKind') && (
                          <FormHelperText>
                            {errors.calculatedPaymentKind}
                          </FormHelperText>
                        )}
                        {values.calculatedPaymentKind === 'SINGLE' &&
                          fieldError('installmentCount') && (
                            <FormHelperText>
                              {errors.installmentCount}
                            </FormHelperText>
                          )}
                      </FormControl>
                    </Grid>
                    {values.calculatedPaymentKind === 'INSTALLMENTS' && (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          {...field(
                            'installmentCount',
                            values,
                            touched,
                            errors
                          )}
                          label="Número de cuotas"
                          error={Boolean(fieldError('installmentCount'))}
                          helperText={
                            fieldError('installmentCount') ||
                            'Ejemplo: 6 cuotas en 12 meses son pagos cada dos meses.'
                          }
                          type="number"
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                      </Grid>
                    )}
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        {...field('monthlyInterest', values, touched, errors)}
                        label="Tasa de interés mensual (%) — opcional"
                        type="number"
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                  </>
                ) : (
                  values.paymentScheduleMode === 'CUSTOM' && (
                    <Grid size={12}>
                      <MutualCustomScheduleFields
                        errors={errors.customInstallments}
                        installments={values.customInstallments}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        setFieldValue={setFieldValue}
                      />
                    </Grid>
                  )
                )}
              </Grid>
              {values.paymentScheduleMode === 'CALCULATED' &&
                Number(values.monthlyInterest) > 0 && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    La cuota ya incluye este costo. El documento lo identifica
                    expresamente y aclara que no se agregará otro interés
                    ordinario si los pagos se realizan según lo pactado.
                  </Alert>
                )}
              {preview ? (
                <MutualPaymentPlanSummary
                  preview={preview}
                  calculated={values.paymentScheduleMode === 'CALCULATED'}
                />
              ) : (
                <Typography
                  color="text.secondary"
                  sx={{ mt: 2 }}
                  variant="body2"
                >
                  {fieldError('installmentCount') || planMessage}
                </Typography>
              )}
            </ProgressiveFieldGroup>
            <ProgressiveFieldGroup
              id="payment"
              title="Medio de pago"
              complete={fieldsAreComplete(values, [
                'paymentMethod',
                ...(values.paymentMethod === 'BANK_TRANSFER'
                  ? ['paymentBank', 'paymentAccount']
                  : ['paymentDetails']),
              ])}
              errorCount={countFieldErrors(
                errors,
                [
                  'paymentMethod',
                  'paymentBank',
                  'paymentAccount',
                  'paymentDetails',
                ],
                touched,
                submitCount > 0
              )}
              expanded={activeGroup === 'payment'}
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
                    {...field('paymentMethod', values, touched, errors)}
                    label="Forma de pago"
                    select
                    onChange={(event) => {
                      handleChange(event);
                      setFieldValue('paymentBank', '');
                      setFieldValue('paymentAccount', '');
                      setFieldValue('paymentDetails', '');
                    }}
                    onBlur={handleBlur}
                  >
                    <MenuItem value="BANK_TRANSFER">
                      Depósito o transferencia
                    </MenuItem>
                    <MenuItem value="CASH">Efectivo</MenuItem>
                    <MenuItem value="OTHER">Otra forma pactada</MenuItem>
                  </TextField>
                </Grid>
                {values.paymentMethod === 'BANK_TRANSFER' ? (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        {...field('paymentBank', values, touched, errors)}
                        label="Banco para el pago"
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        {...field('paymentAccount', values, touched, errors)}
                        label="Número de cuenta"
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                  </>
                ) : (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      {...field('paymentDetails', values, touched, errors)}
                      label={
                        values.paymentMethod === 'CASH'
                          ? 'Lugar del pago en efectivo'
                          : 'Forma y lugar de pago pactados'
                      }
                      helperText={
                        fieldError('paymentDetails') ||
                        (values.paymentMethod === 'CASH'
                          ? 'Ejemplo: el domicilio del acreedor, en el distrito de Santa Tecla.'
                          : undefined)
                      }
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                  </Grid>
                )}
              </Grid>
            </ProgressiveFieldGroup>
            <ProgressiveFieldGroup
              id="interest"
              title="Intereses y destino"
              accent="accent.bronze"
              complete={fieldsAreComplete(values, [
                'fundsPurpose',
                ...(values.allowsEarlyPayments ? ['earlyPaymentTerms'] : []),
              ])}
              errorCount={countFieldErrors(
                errors,
                [
                  'fundsPurpose',
                  'defaultInterest',
                  'administrativeExpenses',
                  'earlyPaymentTerms',
                ],
                touched,
                submitCount > 0
              )}
              expanded={activeGroup === 'interest'}
              onSelect={setActiveGroup}
            >
              <Grid container spacing={2}>
                <Grid size={12}>
                  <TextField
                    {...field('fundsPurpose', values, touched, errors)}
                    label="Destino de los fondos"
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Grid>
                <Grid
                  size={{
                    xs: 12,
                    sm: 6,
                  }}
                >
                  <TextField
                    {...field('defaultInterest', values, touched, errors)}
                    label="Interés por mora (%) — opcional"
                    type="number"
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Grid>
                {values.defaultInterest && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      {...field(
                        'defaultInterestPeriod',
                        values,
                        touched,
                        errors
                      )}
                      label="Periodicidad del interés por mora"
                      select
                      onChange={handleChange}
                      onBlur={handleBlur}
                    >
                      <MenuItem value="MONTHLY">Mensual</MenuItem>
                      <MenuItem value="ANNUAL">Anual</MenuItem>
                    </TextField>
                  </Grid>
                )}
                <Grid
                  size={{
                    xs: 12,
                    sm: 6,
                  }}
                >
                  <TextField
                    {...field(
                      'administrativeExpenses',
                      values,
                      touched,
                      errors
                    )}
                    label="Gastos administrativos (%) — opcional"
                    type="number"
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Grid>
                <Grid size={12}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={values.allowsEarlyPayments}
                        onChange={(event) => {
                          setFieldValue(
                            'allowsEarlyPayments',
                            event.target.checked
                          );
                          if (!event.target.checked)
                            setFieldValue('earlyPaymentTerms', '');
                        }}
                      />
                    }
                    label="Las partes permiten abonos anticipados"
                  />
                </Grid>
                {values.allowsEarlyPayments && (
                  <Grid size={12}>
                    <TextField
                      {...field('earlyPaymentTerms', values, touched, errors)}
                      label="Aplicación y condiciones de los abonos anticipados"
                      multiline
                      minRows={2}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                  </Grid>
                )}
              </Grid>
            </ProgressiveFieldGroup>
            <ProgressiveFieldGroup
              id="instrument"
              title="Formalización del mutuo"
              accent="accent.teal"
              complete={fieldsAreComplete(
                values,
                values.instrumentType === 'PUBLIC_DEED'
                  ? ['instrumentType', 'deedNumber', 'protocolBookNumber']
                  : ['instrumentType']
              )}
              errorCount={countFieldErrors(
                errors,
                ['instrumentType', 'deedNumber', 'protocolBookNumber'],
                touched,
                submitCount > 0
              )}
              expanded={activeGroup === 'instrument'}
              onSelect={setActiveGroup}
            >
              <Grid container spacing={2}>
                <Grid size={12}>
                  <FormControl
                    component="fieldset"
                    error={Boolean(fieldError('instrumentType'))}
                  >
                    <FormLabel component="legend">
                      Documento que se firmará
                    </FormLabel>
                    <RadioGroup
                      name="instrumentType"
                      value={values.instrumentType}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      sx={{ gap: 1.25, mt: 1.25 }}
                    >
                      {instruments.map(({ value, label, description }) => {
                        const descriptionId = `${instrumentId}-${value}`;
                        return (
                          <Box
                            key={value}
                            sx={{
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 1,
                              p: 1,
                            }}
                          >
                            <FormControlLabel
                              value={value}
                              disabled={
                                value === 'PRIVATE_AUTHENTICATED' &&
                                values.guaranteeType === 'MORTGAGE'
                              }
                              control={
                                <Radio
                                  slotProps={{
                                    input: {
                                      'aria-describedby': descriptionId,
                                    },
                                  }}
                                  sx={{ mr: 0.5, p: 0.75 }}
                                />
                              }
                              label={
                                <Typography component="span" fontWeight={650}>
                                  {label}
                                </Typography>
                              }
                              sx={{ m: 0 }}
                            />
                            <Typography
                              id={descriptionId}
                              color="text.secondary"
                              variant="body2"
                              sx={{ ml: 5, mt: 0.25, mb: 0.5 }}
                            >
                              {description}
                            </Typography>
                          </Box>
                        );
                      })}
                    </RadioGroup>
                    {fieldError('instrumentType') && (
                      <FormHelperText>{errors.instrumentType}</FormHelperText>
                    )}
                    {values.guaranteeType === 'MORTGAGE' && (
                      <FormHelperText>
                        La garantía hipotecaria requiere escritura pública.
                      </FormHelperText>
                    )}
                  </FormControl>
                </Grid>
                {values.instrumentType === 'PUBLIC_DEED' && (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        {...field('deedNumber', values, touched, errors)}
                        label="Número de escritura"
                        error={Boolean(fieldError('deedNumber'))}
                        helperText={fieldError('deedNumber')}
                        type="number"
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        {...field(
                          'protocolBookNumber',
                          values,
                          touched,
                          errors
                        )}
                        label="Número de libro de protocolo"
                        error={Boolean(fieldError('protocolBookNumber'))}
                        helperText={fieldError('protocolBookNumber')}
                        type="number"
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            </ProgressiveFieldGroup>
            <ProgressiveFieldGroup
              id="guarantee"
              title="Garantía"
              accent="accent.sage"
              complete={
                fieldsAreComplete(values, ['guaranteeType']) &&
                (!['MOVABLE', 'MORTGAGE'].includes(values.guaranteeType) ||
                  Boolean(values.guaranteeDetails)) &&
                (values.guaranteeType !== 'VEHICLE_PLEDGE' ||
                  Boolean(values.pledgeValue))
              }
              errorCount={countFieldErrors(
                errors,
                [
                  'guaranteeType',
                  'guaranteeDetails',
                  'pledgeValue',
                  'guaranteeDueDate',
                ],
                touched,
                submitCount > 0
              )}
              expanded={activeGroup === 'guarantee'}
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
                    {...field('guaranteeType', values, touched, errors)}
                    label="Tipo de garantía"
                    select
                    onChange={(event) => {
                      handleChange(event);
                      if (event.target.value === 'MORTGAGE') {
                        setFieldValue('instrumentType', 'PUBLIC_DEED');
                      }
                    }}
                    onBlur={handleBlur}
                  >
                    <MenuItem value="NONE">Sin garantía</MenuItem>
                    <MenuItem value="PERSONAL_GUARANTOR">
                      Fiador o garante personal
                    </MenuItem>
                    <MenuItem value="VEHICLE_PLEDGE">
                      Prenda sin desplazamiento sobre vehículo
                    </MenuItem>
                    <MenuItem value="MOVABLE">Garantía mobiliaria</MenuItem>
                    <MenuItem value="MORTGAGE">Garantía hipotecaria</MenuItem>
                  </TextField>
                </Grid>
                {['MOVABLE', 'MORTGAGE'].includes(values.guaranteeType) && (
                  <Grid size={12}>
                    <TextField
                      {...field('guaranteeDetails', values, touched, errors)}
                      label="Descripción del bien dado en garantía"
                      multiline
                      minRows={3}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                  </Grid>
                )}
                {values.guaranteeType === 'VEHICLE_PLEDGE' && (
                  <Grid
                    size={{
                      xs: 12,
                      sm: 6,
                    }}
                  >
                    <TextField
                      {...field('pledgeValue', values, touched, errors)}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">$</InputAdornment>
                          ),
                        },
                      }}
                      label="Valor convenido del vehículo"
                      type="number"
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                  </Grid>
                )}
              </Grid>
              {values.guaranteeType === 'MORTGAGE' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Garantía hipotecaria requiere escritura pública. Tipo
                  seleccionado automáticamente.
                </Alert>
              )}
              {values.guaranteeType === 'PERSONAL_GUARANTOR' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Datos del fiador se solicitarán en siguiente paso.
                </Alert>
              )}
              {values.guaranteeType === 'VEHICLE_PLEDGE' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Los datos del vehículo se solicitarán en el siguiente paso. La
                  inscripción registral debe tramitarse por separado.
                </Alert>
              )}
              {values.billOfExchangeGuarantee && (
                <DateField
                  {...field('guaranteeDueDate', values, touched, errors)}
                  label="Vencimiento de la letra"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  sx={{ mt: 2, maxWidth: 420 }}
                />
              )}
            </ProgressiveFieldGroup>
            <ProgressiveFieldGroup
              id="signing"
              title="Lugar y hora de firma"
              description="Seleccione municipio y distrito según la reorganización territorial vigente."
              accent="accent.teal"
              complete={fieldsAreComplete(values, [
                'signingState',
                'signingMunicipality',
                'signingDistrict',
                'signingTime',
              ])}
              errorCount={countFieldErrors(
                errors,
                [
                  'signingState',
                  'signingMunicipality',
                  'signingDistrict',
                  'signingTime',
                ],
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
                    {...field('signingState', values, touched, errors)}
                    label="Departamento"
                    onBlur={handleBlur}
                    onChange={(event) => {
                      handleChange(event);
                      setFieldValue('signingMunicipality', '');
                      setFieldValue('signingDistrict', '');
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
                    {...field('signingMunicipality', values, touched, errors)}
                    disabled={!values.signingState}
                    label="Municipio"
                    onBlur={handleBlur}
                    onChange={(event) => {
                      handleChange(event);
                      setFieldValue('signingDistrict', '');
                    }}
                    select
                  >
                    {Object.keys(
                      DataTerritorialDivision[values.signingState] || {}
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
                    {...field('signingDistrict', values, touched, errors)}
                    disabled={!values.signingMunicipality}
                    label="Distrito"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    select
                  >
                    {(
                      DataTerritorialDivision[values.signingState]?.[
                        values.signingMunicipality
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
                      <TextField
                        {...field('signingTime', values, touched, errors)}
                        slotProps={{
                          htmlInput: { step: 300 },
                          inputLabel: { shrink: true },
                        }}
                        label="Hora de firma"
                        onBlur={handleBlur}
                        onChange={handleChange}
                        type="time"
                      />
                    </Grid>
                    <Grid size="auto">
                      <Button
                        onClick={() =>
                          setFieldValue('signingTime', currentTimeValue())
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
              title="Identificación ante notario"
              description="Indique si el notario conoce personalmente a cada compareciente."
              accent="accent.bronze"
              complete={fieldsAreComplete(values, [
                'identifiesDebtor',
                'identifiesCreditor',
              ])}
              errorCount={countFieldErrors(
                errors,
                ['identifiesDebtor', 'identifiesCreditor'],
                touched,
                submitCount > 0
              )}
              expanded={activeGroup === 'knowledge'}
              onSelect={setActiveGroup}
            >
              <Grid container spacing={2}>
                {[
                  ['identifiesDebtor', 'El notario conoce al deudor'],
                  ['identifiesCreditor', 'El notario conoce al acreedor'],
                ].map(([name, label]) => (
                  <Grid
                    key={name}
                    size={{
                      xs: 12,
                      sm: 6,
                    }}
                  >
                    <Box
                      sx={{
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        py: 1,
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={values[name] === 'Sí'}
                            onChange={(event) =>
                              setFieldValue(
                                name,
                                event.target.checked ? 'Sí' : 'No'
                              )
                            }
                          />
                        }
                        label={
                          <Typography variant="body2" fontWeight={500}>
                            {label}
                          </Typography>
                        }
                      />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </ProgressiveFieldGroup>
            <FormActions
              buttons={workflowButtons(
                onBack,
                goesToReview(values.guaranteeType)
              )}
            />
          </form>
        );
      }}
    </Formik>
  );
}
import { useId, useState } from 'react';
