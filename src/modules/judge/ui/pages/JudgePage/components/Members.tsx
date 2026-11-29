import { useState } from 'react';
import { Button, Stack, Typography } from '@mui/material';
import { grant, revoke, setting, useMembers } from '../../../../application';
import { type Role, type Row, type Team, roles } from '../../../../domain';
import { Columns, Field, Remove, Section, SelectField, Toggle, useLabels } from './FormParts';
import type { Run } from './StudioTools';

export default function Members({
  team,
  user,
  items,
  run,
  refresh,
}: {
  team: Team;
  user: string;
  items: Row[];
  run: Run;
  refresh: () => Promise<void>;
}) {
  const l = useLabels();
  const query = useMembers(user, team.id);
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('setter');
  const [scope, setScope] = useState(0);
  return (
    <Section title={l('members')}>
      <Toggle
        name="allowAi"
        checked={team.allowAi}
        onChange={(v) =>
          run(async () => {
            await setting(team.id, v);
            await refresh();
          })
        }
      />
      <Columns>
        <Field name="username" value={name} onChange={setName} />
        <SelectField
          name="role"
          value={role}
          options={roles.map((v) => [v, l(v)])}
          onChange={(v) => {
            setRole(v as Role);
            if (v === 'admin') setScope(0);
          }}
        />
      </Columns>
      <SelectField
        name="scope"
        value={scope}
        options={[
          [0, l('wholeTeam')],
          ...(role === 'admin' ? [] : items).map((r) => [r.id, r.title] as [number, string]),
        ]}
        onChange={(v) => setScope(Number(v))}
      />
      <Button
        variant="outlined"
        disabled={!name.trim()}
        onClick={() =>
          run(async () => {
            await grant(team.id, name.trim(), role, scope || null);
            setName('');
            await query.mutate();
          })
        }
      >
        {l('grant')}
      </Button>
      {query.error && <Typography color="error">{l('failed')}</Typography>}
      {query.data?.map((m) => (
        <Stack
          key={m.id}
          direction="row"
          gap={1}
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography>
            {m.username} · {l(m.role)}
            <br />
            <small>{items.find((r) => r.id === m.material)?.title ?? l('wholeTeam')}</small>
          </Typography>
          <Remove
            click={() =>
              run(async () => {
                await revoke(team.id, m.id);
                await query.mutate();
              })
            }
          />
        </Stack>
      ))}
    </Section>
  );
}
