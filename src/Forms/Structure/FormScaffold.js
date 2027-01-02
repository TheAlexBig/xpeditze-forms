import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SummaryBanner from '../../Design/SummaryBanner';
import { outlinedSurface, paperSurface } from '../../Design/surfaces';

const emptySummary = 'Pendiente';
const fieldGroupBody = {
  bgcolor: 'background.inset',
  p: { xs: 1.5, sm: 2.25 },
};

export function FormHeading({ title, description, eyebrow, summary = [] }) {
  return (
    <SummaryBanner
      chips={summary.map(
        ({ label, value }) => `${label}: ${value || emptySummary}`
      )}
      sx={{ mb: 3, py: 2.25 }}
    >
      {eyebrow && (
        <Typography
          color="primary.main"
          fontWeight={700}
          sx={{ mb: 0.25 }}
          variant="overline"
        >
          {eyebrow}
        </Typography>
      )}
      <Typography component="h2" variant="h5" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      <Typography color="text.secondary" variant="body2">
        {description}
      </Typography>
    </SummaryBanner>
  );
}

function FieldGroupLabel({ title, description }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography fontWeight={700}>{title}</Typography>
      {description && (
        <Typography color="text.secondary" variant="body2">
          {description}
        </Typography>
      )}
    </Box>
  );
}

export function FieldGroup({
  title,
  description,
  children,
  accent = 'primary.main',
}) {
  return (
    <Box
      sx={{
        ...paperSurface,
        mb: { xs: 3, md: 3.5 },
        overflow: 'hidden',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          px: { xs: 1.5, sm: 2 },
          py: 1.75,
        }}
      >
        <Box
          sx={{
            bgcolor: accent,
            borderRadius: 1,
            flexShrink: 0,
            height: 8,
            mt: { sm: 0.8 },
            width: { xs: 42, sm: 8 },
          }}
        />
        <FieldGroupLabel title={title} description={description} />
      </Stack>
      <Box sx={fieldGroupBody}>{children}</Box>
    </Box>
  );
}

export const countFieldErrors = (
  errors,
  fields,
  touched = {},
  showAll = false
) =>
  fields.filter(
    (field) => Boolean(errors[field]) && (showAll || Boolean(touched[field]))
  ).length;

export const fieldsAreComplete = (values, fields) =>
  fields.every((field) => {
    const value = values[field];
    return value !== undefined && value !== null && String(value).trim() !== '';
  });

export function ProgressiveFieldGroup({
  id,
  title,
  description,
  children,
  accent = 'primary.main',
  expanded,
  onSelect,
  errorCount = 0,
  complete = false,
  optional = false,
}) {
  const status = errorCount
    ? { color: 'error', label: `Revisar ${errorCount}` }
    : complete
      ? { color: 'success', label: 'Completo' }
      : optional
        ? { color: 'default', label: 'Opcional' }
        : { color: 'warning', label: 'Por completar' };

  return (
    <Accordion
      disableGutters
      expanded={expanded}
      onChange={(_, open) => onSelect(open ? id : null)}
      sx={{
        ...outlinedSurface,
        borderColor: errorCount ? 'error.main' : 'divider',
        borderRadius: '8px !important',
        boxShadow: 'none',
        mb: 1.5,
        overflow: 'hidden',
        '&:before': { display: 'none' },
      }}
    >
      <AccordionSummary
        aria-controls={`${id}-content`}
        expandIcon={<Typography aria-hidden="true">⌄</Typography>}
        id={`${id}-header`}
        sx={{
          bgcolor: expanded ? 'background.subtle' : 'background.paper',
          minHeight: 64,
          px: { xs: 1.5, sm: 2 },
          '& .MuiAccordionSummary-content': { my: 1.25 },
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            mr: 1,
            width: '100%',
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ minWidth: 0 }}>
            <Box
              sx={{
                bgcolor: accent,
                borderRadius: 1,
                flexShrink: 0,
                height: 8,
                mt: 0.8,
                width: 8,
              }}
            />
            <FieldGroupLabel title={title} description={description} />
          </Stack>
          <Chip color={status.color} label={status.label} size="small" />
        </Stack>
      </AccordionSummary>
      <AccordionDetails
        aria-labelledby={`${id}-header`}
        id={`${id}-content`}
        sx={fieldGroupBody}
      >
        {children}
      </AccordionDetails>
    </Accordion>
  );
}

export function FormActions({ buttons }) {
  return (
    <Stack
      direction={{ xs: 'column-reverse', sm: 'row' }}
      spacing={1.5}
      sx={{ justifyContent: 'flex-end', mt: 3 }}
    >
      {buttons.map((buttonItem) => (
        <Button
          key={buttonItem.text}
          color={buttonItem.color}
          onClick={buttonItem.action}
          type={buttonItem.type}
          variant={buttonItem.variant}
        >
          {buttonItem.text}
        </Button>
      ))}
    </Stack>
  );
}
