import { useState } from 'react';
import { Link } from 'react-router';
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
} from '@mui/material';
import { useAIUsage } from '../../../application';
import type { AIRequest } from '../../../domain';
import { Glyph, labPath, useLabels } from './common';
import './usage.css';

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 9,
});
const tokens = (n: number | null) =>
  n == null ? '—' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const percentage = (used: number, limit: number) =>
  limit ? Math.min(100, (used / limit) * 100) : 100;

function RequestRow({ item, onClose }: { item: AIRequest; onClose: () => void }) {
  const { tr, stamp } = useLabels();
  return (
    <details className="lab-cost-row">
      <summary>
        <span className="lab-cost-name">
          <strong>{tr('usage.' + item.purpose)}</strong>
          <small>
            {item.task.toUpperCase()} · <time dateTime={item.started}>{stamp(item.started)}</time>
          </small>
        </span>
        <span className="lab-cost-numbers">
          <span title={tr('usage.input')}>↑ {tokens(item.inputTokens)}</span>
          <span title={tr('usage.output')}>↓ {tokens(item.outputTokens)}</span>
        </span>
        <span className="lab-cost-amount">
          <strong>{item.estimatedUsd == null ? '—' : dollars.format(item.estimatedUsd)}</strong>
          <small data-state={item.state}>{tr('usage.' + item.state)}</small>
        </span>
        <Glyph name="down" size={15} />
      </summary>
      <div className="lab-cost-info">
        <div className="lab-between">
          <span>
            {item.provider === 'codex' ? 'Codex CLI' : 'OpenAI API'} · <code>{item.model}</code>
          </span>
          {item.run && (
            <Link
              to={labPath(item.task.startsWith('OLD-') ? 'team' : 'solo', item.task, item.run)}
              onClick={onClose}
            >
              {tr('feedback')} #{item.run} <Glyph name="arrow" size={13} />
            </Link>
          )}
        </div>
        {item.inputTokens !== null && (
          <div className="lab-row">
            <span>
              {tr('usage.cached')} {tokens(item.cachedTokens)}
            </span>
            <span>
              {tr('usage.writes')} {tokens(item.writes)}
            </span>
            <span>
              {tr('usage.reasoning')} {tokens(item.reasoningTokens)}
            </span>
          </div>
        )}
        {item.estimatedUsd === null && item.state !== 'pending' && (
          <span>{tr('usage.unconfirmed')}</span>
        )}
      </div>
    </details>
  );
}

export default function AIUsageDialog({ onClose }: { onClose: () => void }) {
  const { tr } = useLabels();
  const [history, setHistory] = useState<number[]>([]);
  const { data, error, mutate } = useAIUsage(history[history.length - 1]);
  const summary = data?.summary;
  const limits = data?.limits;
  const next = data?.next;
  const amount = Number(summary?.estimated || 0);
  const held = Number(summary?.reserved || 0);
  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={onClose}
      aria-labelledby="lab-usage-title"
      slotProps={{
        paper: {
          className: 'labs lab-usage',
          sx: { m: { xs: 1.5, sm: 3 }, width: { xs: 'calc(100% - 24px)', sm: '100%' } },
        },
      }}
    >
      <DialogTitle id="lab-usage-title" className="lab-between">
        <span className="lab-row">
          <Glyph name="usage" size={21} />
          {tr('usage.title')}
        </span>
        <IconButton size="small" aria-label={tr('close')} onClick={onClose}>
          <Glyph name="cross" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert
            severity="warning"
            action={<Button onClick={() => void mutate()}>{tr('retry')}</Button>}
          >
            {tr('loadError')}
          </Alert>
        )}
        {!data && !error && <LinearProgress />}
        {data && summary && limits && (
          <>
            <div className="lab-cost-window">{tr('usage.window')}</div>
            <div className="lab-cost-meters">
              <div>
                <small>{tr('usage.estimate')}</small>
                <div>
                  <b>{dollars.format(amount)}</b> / {dollars.format(limits.dailyUsd)}
                </div>
                <LinearProgress
                  variant="determinate"
                  color="inherit"
                  aria-label={tr('usage.estimate')}
                  value={percentage(amount, limits.dailyUsd)}
                />
              </div>
              <div>
                <small>{tr('usage.requests')}</small>
                <div>
                  <b>{summary.requests}</b> / {limits.perDay}
                </div>
                <LinearProgress
                  variant="determinate"
                  color="inherit"
                  aria-label={tr('usage.requests')}
                  value={percentage(summary.requests, limits.perDay)}
                />
              </div>
            </div>
            <div className="lab-cost-limits">
              <span>
                {tr('usage.minute')}{' '}
                <b>
                  {summary.minute} / {limits.perMinute}
                </b>
              </span>
              <span>
                {tr('usage.parallel')}{' '}
                <b>
                  {summary.active} / {limits.concurrent}
                </b>
              </span>
            </div>
            {held > 0 && (
              <small className="lab-cost-held" role="status">
                {tr('usage.held')} · {dollars.format(held)}. {tr('usage.holdNote')}
              </small>
            )}
            <section className="lab-cost-tokens" aria-label={tr('usage.tokens')}>
              {(
                [
                  ['input', summary.inputs],
                  ['output', summary.outputs],
                  ['cached', summary.cached],
                ] as const
              ).map(([key, n]) => (
                <div key={key}>
                  <small>{tr('usage.' + key)}</small>
                  <strong>{tokens(n)}</strong>
                </div>
              ))}
            </section>
            <small className="lab-note">{tr('usage.note')}</small>
            <div className="lab-between lab-cost-log">
              <h3>{tr('usage.log')}</h3>
              <small>
                ↑ {tr('usage.input')} &nbsp; ↓ {tr('usage.output')}
              </small>
            </div>
            {!data.requests.length && <p className="lab-note">{tr('usage.blank')}</p>}
            {data.requests.map((item) => (
              <RequestRow key={item.id} item={item} onClose={onClose} />
            ))}
            {(history.length > 0 || next != null) && (
              <div className="lab-between lab-cost-pages">
                <Button
                  disabled={!history.length}
                  onClick={() => setHistory(history.slice(0, -1))}
                  startIcon={<Glyph name="prev" />}
                >
                  {tr('usage.previous')}
                </Button>
                <Button
                  disabled={!next}
                  onClick={() => {
                    if (next) setHistory([...history, next]);
                  }}
                  endIcon={<Glyph name="forward" />}
                >
                  {tr('usage.next')}
                </Button>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
