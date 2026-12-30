import { useState } from 'react';
import { Link } from 'react-router';
import { Menu, MenuItem } from '@mui/material';
import { type Workspace, nextTicket } from '../../../domain';
import { External, Glyph, type WorkProps, git, labMapPath, labPath, useLabels } from './common';

export function siteFor(data: Workspace, task: string) {
  const ticket = data.tickets.find((t) => t.key === task);
  if (ticket?.site && ticket.origin) return { ...ticket.site, host: ticket.origin, task };
}

type Props = Pick<WorkProps, 'data'> & { task: string };

export function SitePicker({ data, task, map }: Props & { map: boolean }) {
  const { tr } = useLabels(data);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const active = siteFor(data, task);
  const choices = Array.from(new Set(data.tickets.map((t) => siteFor(data, t.key)?.host)))
    .flatMap((host) => {
      if (!host) return [];
      const tickets = data.tickets.filter((t) => siteFor(data, t.key)?.host === host);
      const target = host === active?.host ? task : nextTicket(data, tickets).key;
      return [siteFor(data, target)!];
    })
    .sort((a, b) => b.version - a.version);
  if (!choices.length) return null;
  return (
    <>
      <button
        className="lab-plain lab-site-trigger"
        type="button"
        aria-label={tr('chooseSite') + ' · ' + (active?.host || tr('siteMenu'))}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        aria-controls={anchor ? 'lab-sites' : undefined}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          setAnchor(e.currentTarget);
        }}
      >
        <Glyph name="layers" size={16} />
        <span>{active ? 'Angular ' + active.version : tr('siteMenu')}</span>
        <Glyph name="down" size={14} />
      </button>
      <Menu
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        slotProps={{
          paper: { className: 'lab-site-menu' },
          list: { id: 'lab-sites', 'aria-label': tr('chooseSite') },
        }}
      >
        {choices.map((s) => (
          <MenuItem
            key={s.host}
            component={Link}
            selected={active?.host === s.host}
            to={map ? labMapPath('team', s.task) : labPath('team', s.task)}
            onClick={() => setAnchor(null)}
          >
            <span className="lab-site-major">{s.version}</span>
            <span>
              {s.host}
              <small>
                Angular {s.version} · {s.task}
              </small>
            </span>
            <Glyph name={active?.host === s.host ? 'pass' : 'arrow'} size={16} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

export function SiteSource({ data, task }: Props) {
  const { tr } = useLabels(data);
  const site = siteFor(data, task);
  const repo =
    data.teamRepository && (!data.teamAccess || data.teamAccess === 'ready')
      ? git + data.teamRepository + '/tree/main/'
      : '';
  if (!site) return null;
  const path = 'sites/' + site.host;
  return (
    <div className="lab-site-source">
      <div className="lab-row">
        <Glyph name="code" size={17} />
        <External href={'https://' + site.host + site.route}>{site.host + site.route}</External>
        {repo && <External href={repo + path}>{tr('fullSource')}</External>}
      </div>
      <code>cd {path}</code>
      {site.files.length > 0 && (
        <div className="lab-site-files">
          <strong>{tr('issueFiles')}</strong>
          <ul>
            {site.files.map((file) => (
              <li key={file}>
                {repo ? (
                  <External
                    href={
                      git +
                      data.teamRepository +
                      '/blob/main/' +
                      path +
                      '/' +
                      file.split('/').map(encodeURIComponent).join('/')
                    }
                  >
                    {file}
                  </External>
                ) : (
                  <code>{file}</code>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
