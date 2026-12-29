import type { Workspace } from '../entities/labs.types';

export function requestedRun(raw: string | null) {
  if (raw === null) return 0;
  return /^[1-9]\d*$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : -1;
}

export function sampleChoices(
  workspace: Pick<Workspace, 'sampleProgress' | 'requires' | 'runs'>,
  task: string,
  team: boolean,
  preference?: string,
) {
  const need = workspace.requires[task];
  const eligible = (s: string) =>
    !need ||
    (workspace.sampleProgress?.[s]?.includes(need) ??
      workspace.runs.some((r) => r.task === need && r.sample === s && r.state === 'passed'));
  const options = team ? ['original', 'patch'] : ['classic', 'journey', 'broken'].filter(eligible);
  const recent =
    need &&
    workspace.runs.find(
      (r) => r.task === need && r.state === 'passed' && options.includes(r.sample),
    )?.sample;
  const selected =
    preference && options.includes(preference) ? preference : recent || options[0] || '';
  return { options, selected };
}

export function submissionUrl(raw: string, repo: string, team: boolean) {
  const url = raw.trim().replace(/\/$/, '');
  if (!repo && !team) {
    const value = url.replace(/\.git$/i, '');
    return /^https:\/\/github\.com\/[a-z0-9-]{1,39}\/[a-z0-9_-][\w.-]{0,99}$/i.test(value) &&
      !value.includes('..')
      ? value.replace(/^https:\/\/github\.com\//i, 'https://github.com/')
      : '';
  }
  const prefix = 'https://github.com/' + repo + (team ? '/pull/' : '/commit/');
  if (!repo || !url.toLowerCase().startsWith(prefix.toLowerCase())) return '';
  const ref = url.slice(prefix.length);
  return (team ? /^[1-9]\d{0,8}$/ : /^[a-f0-9]{40}$/i).test(ref) ? prefix + ref.toLowerCase() : '';
}

export function shortCommit(revision: string) {
  const sha = revision.slice(revision.lastIndexOf('/') + 1);
  return sha.slice(0, 8);
}

export function suggestedCommit(
  data: Pick<Workspace, 'repository' | 'runs' | 'requires'>,
  task: string,
) {
  const needed = data.requires[task];
  if (!needed || !data.repository) return '';
  const previous = data.runs.find(
    (r) =>
      r.repository === data.repository && r.task === needed && !r.sample && r.state === 'passed',
  );
  return previous
    ? submissionUrl(
        'https://github.com/' + data.repository + '/commit/' + previous.commit,
        data.repository,
        false,
      )
    : '';
}
