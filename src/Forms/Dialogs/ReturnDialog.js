import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import useClasses from '../../Utils/UseClasses';

const ReturnDialog = ({ open, handleClose, keepsDraft = false }) => {
  const styles = () => ({
    dialog: {
      padding: '4px',
    },
  });
  const classes = useClasses(styles);

  return (
    <Dialog className={classes.dialog} open={open} onClose={handleClose}>
      <DialogTitle>
        {keepsDraft ? '¿Salir de la compraventa?' : 'Ventana de confirmación'}
      </DialogTitle>
      <DialogContent>
        {keepsDraft ? (
          <DialogContentText>
            Podrá continuar este borrador al volver a Compraventa.
          </DialogContentText>
        ) : (
          <DialogContentText component="div">
            <Typography>
              {' '}
              Al regresar al inicio perderás todos los datos que hayas
              ingresado.
            </Typography>
            <Typography>¿Estás seguro de que quieres regresar?</Typography>
          </DialogContentText>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="secondary">
          {keepsDraft ? 'Seguir editando' : 'Cancelar'}
        </Button>
        <Button href="/">
          {keepsDraft ? 'Salir y conservar borrador' : 'Aceptar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReturnDialog;
