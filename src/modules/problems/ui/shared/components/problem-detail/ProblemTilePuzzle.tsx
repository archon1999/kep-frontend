import { type PointerEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Typography } from '@mui/material';

const lengths = [7, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 1, 1];
const weights = [5, 2, 7, 5, 5, 3, 4, 2, 6, 1, 4, 3, 3, 2, 3, 1, 4];
const rowSize = 12;

function complete(order: number[], weighted: boolean) {
  let length = 0;
  let weight = 0;
  for (const id of order) {
    length += lengths[id];
    weight += weights[id];
    if (length > rowSize) return false;
    if (length === rowSize) {
      if (weighted && weight !== rowSize) return false;
      length = 0;
      weight = 0;
    }
  }
  return length === 0;
}

export const ProblemTilePuzzle = ({ weighted = false }: { weighted?: boolean }) => {
  const { t } = useTranslation();
  const [order, setOrder] = useState(() => lengths.map((_, id) => id));
  const [selected, setSelected] = useState<number | null>(null);
  const [destination, setDestination] = useState<number | null>(null);
  const drag = useRef<{ x: number; y: number; pointer: number } | null>(null);

  const move = (from: number, to: number) => {
    setOrder((previous) => {
      const next = [...previous];
      next.splice(previous.indexOf(from), 1);
      next.splice(previous.indexOf(to), 0, from);
      return next;
    });
    setSelected(null);
  };

  const select = (id: number) => {
    if (selected === null) setSelected(id);
    else if (selected === id) setSelected(null);
    else move(selected, id);
  };

  const targetAt = (event: PointerEvent<HTMLButtonElement>) => {
    const board = event.currentTarget.parentElement;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('button');
    return target && target.parentElement === board ? Number(target.dataset.tile) : null;
  };

  const cancelDrag = () => {
    drag.current = null;
    setDestination(null);
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="body2" sx={{ mb: 1 }}>
        {t(weighted ? 'problems.detail.weightedTileHint' : 'problems.detail.tileHint')}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${rowSize}, minmax(0, 1fr))`,
          gap: '4px',
        }}
      >
        {order.map((id) => (
          <Button
            key={id}
            data-tile={id}
            variant={selected === id ? 'contained' : 'outlined'}
            aria-pressed={selected === id}
            onClick={(event) => {
              if (event.detail === 0) select(id);
            }}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              drag.current = { x: event.clientX, y: event.clientY, pointer: event.pointerId };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (drag.current?.pointer !== event.pointerId) return;
              const target = targetAt(event);
              setDestination(target === id ? null : target);
            }}
            onPointerUp={(event) => {
              const start = drag.current;
              if (start?.pointer !== event.pointerId) return;
              const target = targetAt(event);
              cancelDrag();
              if (target !== null && target !== id) move(id, target);
              else if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) select(id);
            }}
            onPointerCancel={cancelDrag}
            onLostPointerCapture={cancelDrag}
            sx={{
              gridColumn: `span ${lengths[id]}`,
              minWidth: 0,
              minHeight: 46,
              px: 0,
              py: 0.5,
              display: 'flex',
              flexDirection: 'column',
              lineHeight: 1.2,
              touchAction: 'none',
              userSelect: 'none',
              cursor: 'grab',
              '&:active': { cursor: 'grabbing', bgcolor: 'action.selected' },
              outline: destination === id ? '2px solid currentColor' : undefined,
            }}
          >
            <span>{lengths[id]}</span>
            {weighted && (
              <Box component="span" sx={{ fontWeight: 400 }}>
                {weights[id]}
              </Box>
            )}
          </Button>
        ))}
      </Box>
      {complete(order, weighted) && (
        <Typography role="status" sx={{ mt: 1, color: 'success.main', fontWeight: 700 }}>
          {t('problems.detail.answer')} {weighted ? '232912' : '20232912'}
        </Typography>
      )}
    </Box>
  );
};
