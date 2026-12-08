import { useState } from 'react';
import { Button, Stack, Typography } from '@mui/material';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import { grant, revoke, setting, useMembers } from '../../../../application';
import { type Role, type Row, type Team, roles } from '../../../../domain';
import { Columns, Field, Remove, SelectField, Toggle, useLabels } from './FormParts';
import type { Run } from './StudioTools';

function canScope(role: Role, item: Row) {
  if (role === 'setter') return item.kind === 'problem';
  if (role === 'editor') return item.kind === 'question';
  if (role === 'organizer') return item.kind === 'contest' || item.kind === 'arena';
  return role !== 'admin';
}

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
  const [scope, setScope] = useState<number | ''>(0);
  const scopedItems = items.filter((item) => canScope(role, item));
  const validScope = scope === 0 || scopedItems.some((item) => item.id === scope);
  return (
    <Stack gap={2}>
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
            if (
              scope !== 0 &&
              !items.some((item) => item.id === scope && canScope(v as Role, item))
            )
              setScope('');
          }}
        />
      </Columns>
      <SelectField
        name="scope"
        value={validScope ? scope : ''}
        options={[
          ...(!validScope ? [['', l('chooseScope')] as [string, string]] : []),
          [0, l('wholeTeam')],
          ...scopedItems.map((r) => [r.id, r.title] as [number, string]),
        ]}
        onChange={(v) => setScope(v === '' ? '' : Number(v))}
      />
      <Button
        variant="outlined"
        disabled={!name.trim() || !validScope}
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
            <UserPopover username={m.username} sx={{ display: 'inline' }} /> · {l(m.role)}
            <br />
            <small>
              {m.material === null
                ? l('wholeTeam')
                : (items.find((r) => r.id === m.material)?.title ?? '#' + m.material)}
            </small>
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
    </Stack>
  );
}
