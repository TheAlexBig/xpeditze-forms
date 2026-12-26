import { useEffect, useId, useRef, useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { normalizeDui } from '../PersonMemory';

const personName = (person) =>
  [person.nombre, person.apellido].filter(Boolean).join(' ');

const personLabel = (person) =>
  [personName(person), person.documento, person.oficio]
    .filter(Boolean)
    .join(' / ');

export default function SavedPersonSearch({ people, onLoad }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [loadedName, setLoadedName] = useState('');
  const toggle = useRef(null);
  const input = useRef(null);
  const searchId = useId();

  useEffect(() => {
    if (searchOpen) input.current?.focus();
  }, [searchOpen]);

  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
      <Button
        ref={toggle}
        aria-controls={searchOpen ? searchId : undefined}
        aria-expanded={searchOpen}
        onClick={() => setSearchOpen(!searchOpen)}
        size="small"
        variant="outlined"
      >
        {searchOpen
          ? 'Cerrar búsqueda'
          : 'Usar datos de una persona registrada'}
      </Button>
      {searchOpen && (
        <Box id={searchId} sx={{ width: '100%' }}>
          <Autocomplete
            fullWidth
            clearOnBlur={false}
            options={people}
            noOptionsText="No hay coincidencias. Para ingresar a una persona nueva, cierre la búsqueda y complete el formulario."
            getOptionLabel={personLabel}
            isOptionEqualToValue={(option, value) =>
              normalizeDui(option.documento) === normalizeDui(value.documento)
            }
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.preventDefault();
            }}
            onChange={(_, person) => {
              if (!person) return;
              onLoad(person);
              setLoadedName(personName(person));
              setSearchOpen(false);
              toggle.current?.focus();
            }}
            renderOption={(props, person) => {
              const { key, ...optionProps } = props;
              return (
                <Box component="li" key={key} {...optionProps}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography fontWeight={650} variant="body2">
                      {personName(person)}
                    </Typography>
                    <Typography color="text.secondary" variant="caption">
                      {person.documento} / {person.oficio}
                    </Typography>
                  </Box>
                </Box>
              );
            }}
            getOptionKey={(person) => normalizeDui(person.documento)}
            renderInput={(params) => (
              <TextField
                {...params}
                inputRef={input}
                label="Buscar por nombre, DUI u oficio"
                helperText="Elija un resultado para llenar el formulario con los datos guardados."
                size="small"
              />
            )}
          />
        </Box>
      )}
      <Box role="status" sx={{ '&:empty': { display: 'none' } }}>
        {loadedName && (
          <Typography color="success.main" variant="body2">
            Se cargaron los datos de {loadedName}. Revise el formulario.
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
