import { useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { type Actions, useLabels } from './common';

function httpsOrigin(value: string) {
  try {
    const url = new URL(value.trim());
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    )
      return '';
    return url.origin;
  } catch {
    return '';
  }
}

export default function DeploymentPanel({
  task,
  target,
  proof,
  busy,
  send,
}: Actions & {
  task: 'development' | 'production';
  target: string;
  proof: string;
}) {
  const { tr } = useLabels();
  const [value, setValue] = useState(target || '');
  const [saved, setSaved] = useState(false);
  const origin = httpsOrigin(value);
  return (
    <section className="lab-deployment" aria-labelledby="lab-deployment-title">
      <h3 id="lab-deployment-title">{tr('deploymentTitle')}</h3>
      <p>{tr('deploymentBuild')}</p>
      <p>
        {tr('deploymentManifest')} <code>/.well-known/kep-labs.json</code>:
      </p>
      <pre>{JSON.stringify({ owner: proof, commit: '<40-character git SHA>' }, null, 2)}</pre>
      <p>{tr('deploymentOrigins')}</p>
      <p>{tr('deploymentChange')}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!origin || busy) return;
          void send({ action: 'domain', task, url: origin }).then(setSaved);
        }}
      >
        <TextField
          size="small"
          fullWidth
          type="url"
          label={tr('deploymentOrigin')}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setSaved(false);
          }}
          error={!!value.trim() && !origin}
          helperText={value.trim() && !origin ? tr('invalidOrigin') : undefined}
          placeholder="https://example.com"
          disabled={busy}
        />
        <Button type="submit" variant="outlined" disabled={!origin || busy}>
          {tr('deploymentSave')}
        </Button>
      </form>
      {saved && <Alert severity="success">{tr('deploymentSaved')}</Alert>}
    </section>
  );
}
