import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import ConfirmDialog from './ConfirmDialog';

// Shared shell for every add/edit form: title, scrollable body, sticky Cancel/Save.
// Once anything inside has been edited, closing asks before discarding the changes.
export default function FormDialog({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
  submitting = false,
  submitLabel = 'Save',
  maxWidth = 'sm',
  fullScreen: forceFullScreen = false,
  minHeight,
  children,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [dirty, setDirty] = useState(false);
  const [confirmingClose, setConfirmingClose] = useState(false);

  const requestClose = () => {
    if (submitting) return;
    if (dirty) setConfirmingClose(true);
    else onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!submitting) onSubmit();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={requestClose}
        maxWidth={maxWidth}
        fullWidth
        fullScreen={forceFullScreen || isMobile}
        TransitionProps={{
          // Put the cursor in the first field once the dialog has finished opening.
          onEntered: (node) => {
            if (node.contains(document.activeElement) && document.activeElement.matches('input, textarea')) return;
            node.querySelector('input:not([type=hidden]):not([type=file]):not([disabled]), textarea:not([aria-hidden])')?.focus();
          },
        }}
        PaperProps={{
          component: 'form',
          onSubmit: handleSubmit,
          noValidate: true,
          sx: minHeight ? { minHeight } : undefined,
          // Any typing, selection or upload inside the form marks it as edited.
          onChangeCapture: () => setDirty(true),
          onInputCapture: () => setDirty(true),
          onClickCapture: (e) => {
            if (e.target.closest?.('[role="option"], [role="switch"], input[type="checkbox"]')) setDirty(true);
          },
        }}
      >
        <DialogTitle sx={{ pr: 7 }}>
          {title}
          {subtitle && (
            <Box component="div" sx={{ fontSize: '0.85rem', fontWeight: 400, color: 'text.secondary', mt: 0.5 }}>
              {subtitle}
            </Box>
          )}
          <IconButton
            aria-label="Close"
            onClick={requestClose}
            disabled={submitting}
            sx={{ position: 'absolute', right: 12, top: 12 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>{children}</DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={requestClose} disabled={submitting} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {submitting ? 'Saving…' : submitLabel}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={confirmingClose}
        title="Discard changes?"
        message="You have unsaved changes in this form. If you close it now, they will be lost."
        confirmLabel="Discard changes"
        onConfirm={() => {
          setConfirmingClose(false);
          onClose();
        }}
        onClose={() => setConfirmingClose(false)}
      />
    </>
  );
}
