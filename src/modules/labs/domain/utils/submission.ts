import type { Run, Workspace } from '../entities/labs.types';

// Older reports include plain-text references only. Keep them unless the same
// references are available next to the corresponding checks.
export function reviewSummary(report: Run['report']) {
  const text = report.feedback ?? '';
  const refs = Object.values(report.citations ?? {});
  if (
    !refs.length ||
    !refs.every((r) => report.files?.includes(r.file) && Number.isSafeInteger(r.line) && r.line > 0)
  )
    return text;
  const suffix = ' (' + [...new Set(refs.map((r) => r.file + ':' + r.line))].join(', ') + ')';
  return text.endsWith(suffix) ? text.slice(0, -suffix.length) : text;
}

export function requestedRun(raw: string | null) {
  if (raw === null) return 0;
  return /^[1-9]\d*$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : -1;
}

export const proofPaths = (text: string) =>
  text
    .split('\n')
    .map((part) => part.trim())
    .filter(Boolean);

export function apiRuntime(files: string[], selected: string, port: string) {
  const entries = [...new Set(files.filter((file) => /\.(py|js|cjs|mjs)$/.test(file)))];
  const entry = entries.length === 1 ? entries[0] : entries.includes(selected) ? selected : '';
  const number = Number(port);
  const validPort = /^\d+$/.test(port) && number >= 1024 && number <= 65535;
  return {
    entries,
    entry,
    validPort,
    runtime: entry && validPort ? { entry, port: number } : undefined,
  };
}

// Moving or deleting a path must not submit another file's contents under its name.
export function alignExamples(oldPaths: string[], paths: string[], contents: string[]) {
  if (!paths.length) return oldPaths.length > 1 ? [] : contents.slice(0, 1);
  return paths.slice(0, 5).map((path, index) => {
    const from = oldPaths.indexOf(path);
    if (from >= 0) return contents[from] ?? '';
    if (!oldPaths.length && index === 0) return contents[0] ?? '';
    if (oldPaths.length === paths.length && !paths.includes(oldPaths[index]))
      return contents[index] ?? '';
    return '';
  });
}

// During a multi-line edit a path may disappear for a keystroke (or an undo).
// Remember removed editors separately. Only visible editors enter the submission.
export function editProofPaths(
  before: string[],
  after: string[],
  contents: string[],
  previous?: ReadonlyMap<string, string>,
) {
  const removed = new Map(previous);
  const examples = alignExamples(before, after, contents);
  const visible = after.slice(0, 5);
  for (const [index, path] of visible.entries()) {
    if (!before.includes(path) && removed.has(path)) examples[index] = removed.get(path)!;
    removed.delete(path);
  }
  for (const [index, path] of before.slice(0, 5).entries()) {
    const text = contents[index];
    if (!text || visible.includes(path)) continue;
    if (before.length === after.length && examples[index] === text) continue;
    removed.set(path, text);
  }
  // Limit retention to two full sets of editors.
  while (removed.size > 10) removed.delete(removed.keys().next().value!);
  return { examples, removed };
}

export function proofEditorState(files: string[], examples: string[]) {
  // The server counts Unicode code points across all selected files, including whitespace.
  const contents = files.slice(0, 5).map((_, i) => examples[i] || '');
  const total = contents.reduce((sum, text) => sum + Array.from(text).length, 0);
  const shortFile = contents.findIndex((text) => (text.match(/[\p{L}\p{N}]/gu)?.length ?? 0) < 5);
  return { total, oversized: total > 18000, shortFile };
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
