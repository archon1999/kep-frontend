import { useState } from 'react';
import { Link } from 'react-router';
import { Menu, MenuItem } from '@mui/material';
import { External, Glyph, type WorkProps, git, labMapPath, labPath, useLabels } from './common';

const sites = [
  { host: 'old.kep.uz', version: 19, task: 'OLD-11', folder: 'ui/components/project-sidebar' },
  { host: 'old.old.kep.uz', version: 18, task: 'OLD-2', folder: 'pages/project/project-sidebar' },
  {
    host: 'old.old.old.kep.uz',
    version: 14,
    task: 'OLD-3',
    folder: 'project/project-detail/project-sidebar',
  },
];
export const siteFor = (task: string) => sites.find((site) => site.task === task);
export const siteRoot = (task: string) => {
  const site = siteFor(task);
  return site ? 'sites/' + site.host : 'src';
};
type Props = Pick<WorkProps, 'data'> & { task: string };

export function SitePicker({ data, task, map }: Props & { map: boolean }) {
  const { tr } = useLabels(data);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const active = siteFor(task);
  const choices = sites.filter((s) => data.tickets.some((t) => t.key === s.task));
  if (!choices.length) return null;
  return (
    <>
      <button
        className="lab-plain lab-site-trigger"
        type="button"
        aria-label={tr('chooseSite') + ' · ' + (active?.host || tr('practiceRepo'))}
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
            selected={active === s}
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
            <Glyph name={active === s ? 'pass' : 'arrow'} size={16} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

export function SiteSource({ data, task }: Props) {
  const { tr } = useLabels(data);
  const site = siteFor(task);
  const repo =
    data.teamRepository && (!data.teamAccess || data.teamAccess === 'ready')
      ? git + data.teamRepository + '/tree/main/'
      : '';
  if (!site || data.demo)
    return (
      <div className="lab-row lab-origin">
        <Glyph name="code" />
        <span>{tr('practiceRepo')}</span>
        {repo && <External href={repo + 'src'}>{tr('sourceVersion')}</External>}
      </div>
    );
  const path = siteRoot(task);
  return (
    <div className="lab-site-source">
      <div className="lab-row">
        <Glyph name="code" size={17} />
        <External href={'https://' + site.host + '/practice/projects'}>{site.host}</External>
        {repo && (
          <>
            <External href={repo + path}>{tr('fullSource')}</External>
            <External href={repo + path + '/src/app/modules/projects/' + site.folder}>
              {tr('workingFolder')}
            </External>
          </>
        )}
      </div>
      <code>cd {path}</code>
    </div>
  );
}
