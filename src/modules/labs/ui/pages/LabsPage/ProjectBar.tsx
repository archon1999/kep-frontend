import { useState } from 'react';
import { Link, useParams } from 'react-router';
import LanguageMenu from 'app/layouts/main-layout/common/LanguageMenu';
import ThemeToggler from 'app/layouts/main-layout/common/ThemeToggler';
import { resources } from 'app/routes/resources';
import { WorkspaceToolbar } from 'shared/components/sections/common/Workspace';
import AIUsageDialog from './AIUsageDialog';
import {
  External,
  Glyph,
  type Project,
  type WorkProps,
  board,
  git,
  labMapPath,
  labPath,
  useLabels,
} from './common';

type Props = Pick<WorkProps, 'data'> & { project: Project; task: string; map: boolean };

export default function ProjectBar({ project, data, task, map }: Props) {
  const { tr } = useLabels();
  const { run } = useParams();
  const [showUsage, setShowUsage] = useState(false);
  const repo = project === 'team' ? data.teamRepository : data.repository;
  return (
    <WorkspaceToolbar component="header" className="lab-bar">
      <div className="lab-breadcrumb">
        <Link to={resources.Labs} className="lab-home" aria-label={tr('title')}>
          <Glyph name="back" size={17} />
          <span>{tr('title')}</span>
        </Link>
        <h1>{tr(project)}</h1>
      </div>
      <nav className="lab-views" aria-label={tr(project)}>
        <Link to={labMapPath(project, task)} aria-current={map ? 'page' : undefined} replace={map}>
          <Glyph name="map" size={17} />
          {tr('mapShort')}
        </Link>
        <Link
          to={labPath(project, task)}
          aria-current={!map ? 'page' : undefined}
          replace={!map && !run}
        >
          <Glyph name="screen" size={17} />
          {tr('workspace')}
        </Link>
      </nav>
      <div className="lab-bar-actions">
        {data.demo && <span className="lab-beta">{tr('demo')}</span>}
        {repo && <External href={git + repo}>GitHub</External>}
        {!data.demo && project === 'team' && <External href={board}>Jira</External>}
        {data.ai && (
          <button
            type="button"
            className="lab-plain lab-usage-link"
            onClick={() => setShowUsage(true)}
            title={tr('usage.title')}
            aria-label={tr('usage.title')}
            aria-haspopup="dialog"
          >
            <Glyph name="usage" size={17} />
            <span>{tr('usage.title')}</span>
            <b>AI</b>
          </button>
        )}
        {showUsage && <AIUsageDialog onClose={() => setShowUsage(false)} />}
        <div className="lab-preferences">
          <LanguageMenu type="slim" />
          <ThemeToggler type="slim" />
        </div>
      </div>
    </WorkspaceToolbar>
  );
}
