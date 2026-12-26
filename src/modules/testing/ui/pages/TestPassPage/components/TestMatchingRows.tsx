import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, MenuItem, Select, Stack, Typography, useMediaQuery } from '@mui/material';
import type { TestPassQuestion } from 'modules/testing/domain/entities/test-pass.types';
import QuestionHeader from 'modules/testing/ui/shared/components/QuestionHeader';
import IconifyIcon from 'shared/components/base/IconifyIcon';

type Props = {
  question: TestPassQuestion;
  groupOne: string[];
  groupTwo: string[];
  onChange: (values: string[]) => void;
};

export default function TestMatchingRows({ question, groupOne, groupTwo, onChange }: Props) {
  const { t } = useTranslation();
  const canDrag = useMediaQuery('(min-width: 600px) and (pointer: fine)');
  const [dragging, setDragging] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);

  const swap = (a: number, b: number) => {
    if (a === b || groupTwo[a] == null || groupTwo[b] == null) return;
    const items = groupTwo.slice();
    [items[a], items[b]] = [items[b], items[a]];
    onChange(items);
  };
  const stopDrag = () => {
    setDragging(null);
    setTarget(null);
  };

  return (
    <Stack gap={{ xs: 2, sm: 3 }}>
      <QuestionHeader question={question} />
      <Box
        component="ol"
        aria-labelledby={'test-question-' + question.number}
        sx={{ listStyle: 'none', p: 0, m: 0, borderBottom: 1, borderColor: 'divider' }}
      >
        {groupOne.map((item, i) => (
          <Box
            key={i}
            component="li"
            onDragOver={(event) => {
              if (dragging === null) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              setTarget(i);
            }}
            onDrop={(event) => {
              if (dragging === null) return;
              event.preventDefault();
              swap(dragging, i);
              stopDrag();
            }}
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '24px minmax(0, 1fr)',
                sm: '28px minmax(0, 1.25fr) 24px minmax(0, 1fr)',
              },
              py: { xs: 2, sm: 1.75 },
              gap: { xs: 1, sm: 2 },
              alignItems: 'center',
              borderTop: 1,
              borderColor: 'divider',
              bgcolor: target === i && i !== dragging ? 'action.selected' : undefined,
              '&:focus-within .pair-arrow, &:hover .pair-arrow': { color: 'primary.main' },
            }}
          >
            <Typography variant="metric" color="text.secondary" sx={{ fontSize: 17 }}>
              {String(i + 1).padStart(2, '0')}
            </Typography>
            <Typography sx={{ lineHeight: 1.5, overflowWrap: 'anywhere' }}>{item}</Typography>
            <IconifyIcon
              icon="mdi:arrow-right"
              className="pair-arrow"
              sx={{ display: { xs: 'none', sm: 'block' }, color: 'text.secondary', fontSize: 19 }}
            />
            <Select
              fullWidth
              inputProps={{ 'aria-label': t('tests.matchingLabel', { item }) }}
              value={groupTwo[i] == null ? '' : i}
              onChange={(event) => swap(i, Number(event.target.value))}
              disabled={groupTwo[i] == null}
              MenuProps={{
                slotProps: { paper: { sx: { maxHeight: 360, maxWidth: 'calc(100vw - 32px)' } } },
              }}
              startAdornment={
                canDrag ? (
                  <Box
                    component="span"
                    draggable
                    aria-hidden="true"
                    onMouseDown={(event) => event.stopPropagation()}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', String(i));
                      setDragging(i);
                    }}
                    onDragEnd={stopDrag}
                    sx={{
                      display: 'inline-flex',
                      color: 'text.disabled',
                      cursor: 'grab',
                      alignSelf: 'stretch',
                      alignItems: 'center',
                      pr: 1,
                      '&:hover': { color: 'primary.main' },
                    }}
                  >
                    <IconifyIcon icon="mdi:drag-vertical" sx={{ fontSize: 21 }} />
                  </Box>
                ) : undefined
              }
              sx={{
                gridColumn: { xs: '2', sm: '4' },
                minWidth: 0,
                minHeight: 48,
                pl: canDrag ? 1 : 0,
                opacity: dragging === i ? 0.5 : 1,
                bgcolor: 'action.hover',
                border: 1,
                borderColor: 'divider',
                borderRadius: 0,
                '&:hover, &.Mui-focused': { borderColor: 'primary.main' },
                '& .MuiSelect-select': {
                  whiteSpace: 'normal',
                  overflowWrap: 'anywhere',
                  lineHeight: 1.45,
                  py: 1.25,
                  pl: canDrag ? 0 : 1.5,
                  fontSize: '1rem',
                  fontWeight: 550,
                },
                '& .MuiSelect-icon': { color: 'primary.main' },
              }}
            >
              {groupTwo.map((option, index) => (
                <MenuItem
                  key={index}
                  value={index}
                  sx={{ minHeight: 44, whiteSpace: 'normal', overflowWrap: 'anywhere' }}
                >
                  {option}
                </MenuItem>
              ))}
            </Select>
          </Box>
        ))}
      </Box>
    </Stack>
  );
}
