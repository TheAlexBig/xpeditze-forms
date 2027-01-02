import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SummaryBanner from '../Design/SummaryBanner';
import { outlinedSurface, paperSurface } from '../Design/surfaces';

export const emptyReviewValue = 'Pendiente';

export const formatReviewValue = (value) =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && !value.trim())
    ? emptyReviewValue
    : String(value);

export function ReviewSummary({ title, chips = [] }) {
  return (
    <SummaryBanner chips={chips} sx={{ mb: 2.5 }}>
      <Typography color="text.secondary" fontWeight={650} variant="body2">
        Resumen del documento
      </Typography>
      <Typography component="h3" fontWeight={750} variant="h5">
        {title}
      </Typography>
    </SummaryBanner>
  );
}

export function ReviewField({ label, value, wide = false }) {
  const displayValue = formatReviewValue(value);
  const pending = displayValue === emptyReviewValue;

  return (
    <Grid
      size={{
        xs: 12,
        sm: wide ? 12 : 6,
        md: wide ? 12 : 6,
      }}
      sx={{ display: 'flex' }}
    >
      <Box
        sx={{
          ...outlinedSurface,
          bgcolor: 'background.inset',
          borderColor: pending ? 'warning.light' : 'divider',
          borderRadius: 1.5,
          minWidth: 0,
          p: 1.5,
          width: '100%',
        }}
      >
        <Typography
          color="text.secondary"
          component="dt"
          fontWeight={700}
          sx={{ letterSpacing: '0.02em' }}
          variant="caption"
        >
          {label}
        </Typography>
        <Typography
          color={pending ? 'warning.dark' : 'text.primary'}
          component="dd"
          fontWeight={550}
          sx={{ m: 0, mt: 0.35, overflowWrap: 'anywhere' }}
          variant="body2"
        >
          {displayValue}
        </Typography>
      </Box>
    </Grid>
  );
}

function ReviewFields({ rows }) {
  return (
    <Grid
      columnSpacing={1.5}
      component="dl"
      container
      rowSpacing={1.5}
      sx={{ m: 0 }}
    >
      {rows.map(([label, value, wide]) => (
        <ReviewField key={label} label={label} value={value} wide={wide} />
      ))}
    </Grid>
  );
}

function ReviewGroup({ title, rows }) {
  return (
    <Box>
      <Typography
        color="text.secondary"
        fontWeight={750}
        sx={{ mb: 1, textTransform: 'uppercase' }}
        variant="caption"
      >
        {title}
      </Typography>
      <ReviewFields rows={rows} />
    </Box>
  );
}

export function ReviewSection({
  id,
  number,
  title,
  summary,
  rows = [],
  groups = [],
  content,
  onEdit,
  accent = 'primary.main',
  expanded,
  onSelect,
}) {
  const headerId = `${id}-header`;
  const contentId = `${id}-content`;
  const detailsLabel = expanded ? 'Ocultar detalles' : 'Ver detalles';

  return (
    <Box
      sx={{
        ...paperSurface,
        mb: 2,
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          bgcolor: expanded ? 'background.subtle' : 'background.paper',
          p: { xs: 1.25, sm: 1.5 },
        }}
      >
        <ButtonBase
          aria-controls={contentId}
          aria-expanded={expanded}
          aria-label={`${detailsLabel} de ${title}`}
          id={headerId}
          onClick={() => onSelect(id)}
          sx={{
            borderRadius: 1,
            flex: 1,
            justifyContent: 'flex-start',
            minWidth: 0,
            p: 0.5,
            textAlign: 'left',
            '&:hover': { bgcolor: 'action.hover' },
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
            },
          }}
        >
          <Box
            sx={{
              alignItems: 'center',
              columnGap: { xs: 1, sm: 1.5 },
              display: 'grid',
              gridTemplateAreas: {
                xs: '"number heading" "number action"',
                sm: '"number heading action"',
              },
              gridTemplateColumns: {
                xs: 'auto minmax(0, 1fr)',
                sm: 'auto minmax(0, 1fr) auto',
              },
              rowGap: 0.5,
              width: '100%',
            }}
          >
            <Box
              sx={{
                alignItems: 'center',
                bgcolor: accent,
                borderRadius: 1,
                color: 'common.white',
                display: 'flex',
                gridArea: 'number',
                fontSize: 13,
                fontWeight: 800,
                height: 34,
                justifyContent: 'center',
                width: 34,
              }}
            >
              {number}
            </Box>
            <Box sx={{ gridArea: 'heading', overflowWrap: 'anywhere' }}>
              <Typography component="h3" fontWeight={750} variant="h6">
                {title}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {summary || emptyReviewValue}
              </Typography>
            </Box>
            <Stack
              component="span"
              direction="row"
              spacing={0.5}
              sx={{
                alignItems: 'center',
                color: 'primary.main',
                gridArea: 'action',
              }}
            >
              <Typography component="span" fontWeight={700} variant="body2">
                {detailsLabel}
              </Typography>
              <Box
                aria-hidden="true"
                component="span"
                sx={{
                  transform: expanded ? 'rotate(180deg)' : 'none',
                  transition: 'transform 150ms ease',
                }}
              >
                ⌄
              </Box>
            </Stack>
          </Box>
        </ButtonBase>
        <Button onClick={onEdit} size="small" type="button" variant="outlined">
          Editar
        </Button>
      </Stack>
      <Collapse in={expanded} timeout="auto">
        <Box
          aria-labelledby={headerId}
          id={contentId}
          role="region"
          sx={{ px: { xs: 2, md: 2.5 }, pb: 2.5 }}
        >
          <Divider sx={{ mb: 2 }} />
          {content ||
            (groups.length ? (
              <Stack spacing={2.5}>
                {groups.map((group) => (
                  <ReviewGroup
                    key={group.id ?? group.title}
                    title={group.title}
                    rows={group.values}
                  />
                ))}
              </Stack>
            ) : (
              <ReviewFields rows={rows} />
            ))}
        </Box>
      </Collapse>
    </Box>
  );
}

export const selectReviewSection = (activeSection, selectedSection) =>
  activeSection === selectedSection ? null : selectedSection;

export function ReviewSectionList({ sections, onEdit }) {
  const [activeSection, setActiveSection] = useState('review-section-1');

  const handleSelect = (selectedSection) => {
    setActiveSection((currentSection) =>
      selectReviewSection(currentSection, selectedSection)
    );
  };

  return sections.map((section, index) => {
    const id = `review-section-${index + 1}`;
    return (
      <ReviewSection
        key={section.title}
        id={id}
        number={index + 1}
        title={section.title}
        summary={section.summary}
        rows={section.values}
        groups={section.groups}
        content={section.content}
        accent={section.accent}
        expanded={activeSection === id}
        onSelect={handleSelect}
        onEdit={() => onEdit(section.step)}
      />
    );
  });
}
