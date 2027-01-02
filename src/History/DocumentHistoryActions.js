import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

const downloadFormats = [
  { format: 'docx', label: 'Word' },
  { format: 'pdf', label: 'PDF' },
];

export default function DocumentHistoryActions({ item, onLoad, onDownload }) {
  const hasDraft = Object.keys(item.draft || {}).length > 0;

  return (
    <Stack direction="row" spacing={0.5}>
      <Button
        disabled={!hasDraft}
        onClick={() => onLoad(item)}
        size="small"
        variant="outlined"
      >
        Usar como base
      </Button>
      {downloadFormats.map(({ format, label }) => (
        <Button
          key={format}
          onClick={() => onDownload(item, format)}
          size="small"
        >
          {label}
        </Button>
      ))}
    </Stack>
  );
}
