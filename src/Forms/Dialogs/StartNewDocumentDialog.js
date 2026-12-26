import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

export default function StartNewDocumentDialog({
  open,
  documentTitle,
  onCancel,
  onConfirm,
}) {
  return (
    <Dialog
      aria-describedby="start-new-document-description"
      aria-labelledby="start-new-document-title"
      onClose={onCancel}
      open={open}
    >
      <DialogTitle id="start-new-document-title">
        ¿Empezar un documento nuevo?
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="start-new-document-description">
          Se descartarán los datos del borrador actual de {documentTitle}. Los
          documentos que ya generó seguirán en el historial.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancelar</Button>
        <Button color="error" onClick={onConfirm} variant="contained">
          Descartar y empezar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
