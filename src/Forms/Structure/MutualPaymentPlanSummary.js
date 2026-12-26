import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  formatMutualDate,
  formatMutualMoney,
  formatMutualPaymentFrequency,
} from '../MutualFinancialPreview';

const SummaryValue = ({ label, value, emphasized = false }) => (
  <Grid
    size={{
      xs: 6,
      md: 3,
    }}
  >
    <Typography color="text.secondary" variant="caption">
      {label}
    </Typography>
    <Typography fontWeight={emphasized ? 750 : 650} variant="body2">
      {value}
    </Typography>
  </Grid>
);

export default function MutualPaymentPlanSummary({ preview, calculated }) {
  const { installments } = preview;
  const first = installments[0];
  const last = installments.at(-1);
  const onePayment = installments.length === 1;
  return (
    <Box
      sx={{
        bgcolor: 'action.hover',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1.5,
        mt: 2,
        p: { xs: 1.5, sm: 2 },
      }}
    >
      <Typography fontWeight={750} sx={{ mb: 1.5 }} variant="subtitle2">
        Resumen del plan de pagos
      </Typography>
      <Grid container spacing={1.5}>
        <SummaryValue
          label="Capital"
          value={formatMutualMoney(preview.capital)}
        />
        <SummaryValue
          label="Intereses"
          value={formatMutualMoney(preview.interest)}
        />
        <SummaryValue
          label="Total a pagar"
          value={formatMutualMoney(preview.total)}
          emphasized
        />
        <SummaryValue label="Número de pagos" value={installments.length} />
        <SummaryValue
          label="Frecuencia"
          value={formatMutualPaymentFrequency(preview)}
        />
        {!onePayment && (
          <SummaryValue
            label="Primer pago"
            value={`${formatMutualMoney(first.total)} · ${formatMutualDate(first.date)}`}
          />
        )}
        <SummaryValue
          label={onePayment ? 'Pago al vencimiento' : 'Último pago'}
          value={`${formatMutualMoney(last.total)} · ${formatMutualDate(last.date)}`}
        />
      </Grid>
      {calculated && first.total !== last.total && (
        <Typography color="text.secondary" sx={{ mt: 1 }} variant="body2">
          La última cuota se ajusta para saldar el préstamo.
        </Typography>
      )}
      <Typography fontWeight={700} sx={{ mb: 1, mt: 2 }} variant="caption">
        Fechas de pago
      </Typography>
      <Stack
        spacing={0}
        sx={{
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          maxHeight: 240,
          overflowY: 'auto',
        }}
      >
        {installments.map((installment, index) => (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            key={`${installment.date}-${index}`}
            spacing={0.5}
            sx={{
              alignItems: { xs: 'flex-start', sm: 'center' },
              borderBottom: index < installments.length - 1 ? '1px solid' : 0,
              borderColor: 'divider',
              justifyContent: 'space-between',
              px: 1.5,
              py: 1,
            }}
          >
            <Box>
              <Typography fontWeight={700} variant="body2">
                {onePayment ? 'Pago único' : `Cuota ${index + 1}`} ·{' '}
                {formatMutualDate(installment.date)}
              </Typography>
              <Typography color="text.secondary" variant="caption">
                Capital {formatMutualMoney(installment.capital)} · Interés{' '}
                {formatMutualMoney(installment.interest)}
              </Typography>
            </Box>
            <Typography fontWeight={750} variant="body2">
              {formatMutualMoney(installment.total)}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
