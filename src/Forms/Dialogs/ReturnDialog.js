import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

export default function ReturnDialog({ open, handleClose, onExit }) {
  return (
    <Dialog
      aria-describedby="return-dialog-description"
      aria-labelledby="return-dialog-title"
      open={open}
      onClose={handleClose}
    >
      <DialogTitle id="return-dialog-title">¿Salir del documento?</DialogTitle>
      <DialogContent>
        <DialogContentText id="return-dialog-description">
          Podrá retomar el borrador guardado desde la pantalla de Documentos.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Seguir editando</Button>
        <Button href="/" onClick={onExit}>
          Salir y conservar borrador
        </Button>
      </DialogActions>
    </Dialog>
  );
}
