import { useBeforeUnload, useBlocker } from 'react-router';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useLabels } from './FormParts';

export default function DraftNavigationGuard({ dirty }: { dirty: boolean }) {
  const l = useLabels();
  const blocker = useBlocker(dirty);
  useBeforeUnload((event) => {
    if (dirty) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
  return (
    <Dialog
      open={blocker.state === 'blocked'}
      maxWidth="xs"
      fullWidth
      aria-labelledby="judge-unsaved-title"
      onClose={() => blocker.reset?.()}
    >
      <DialogTitle id="judge-unsaved-title">{l('unsavedTitle')}</DialogTitle>
      <DialogContent>{l('leaveWarning')}</DialogContent>
      <DialogActions>
        <Button color="error" onClick={() => blocker.proceed?.()}>
          {l('discardDraft')}
        </Button>
        <Button variant="contained" autoFocus onClick={() => blocker.reset?.()}>
          {l('continueEditing')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
