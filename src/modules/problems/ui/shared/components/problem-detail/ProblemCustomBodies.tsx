import { ChangeEvent, FC, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Card, Chip, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import type { ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import Swiper from 'shared/components/base/Swiper';
import { toast } from 'sonner';
import 'swiper/css';
import { SwiperSlide } from 'swiper/react';
import { ProblemHtmlPreview } from './ProblemHtmlPreview';
import { ProblemTilePuzzle } from './ProblemTilePuzzle';

interface CustomProblemBodyProps {
  problem: ProblemDetail;
  htmlSource?: string;
}

const randomInt = (lower: number, upper: number) =>
  Math.floor(Math.random() * (upper - lower)) + lower;

const formatTimeParts = (ms: number) => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (value: number) => value.toString().padStart(2, '0');

  return {
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
};

interface CountdownBannerProps {
  durationMs: number;
  message: string;
  resetOnFocusChange?: boolean;
}

const CountdownBanner = ({
  durationMs,
  message,
  resetOnFocusChange = false,
}: CountdownBannerProps) => {
  const { t } = useTranslation();
  const [remainingMs, setRemainingMs] = useState(durationMs);

  useEffect(() => {
    let deadline = Date.now() + durationMs;
    let timer: number;
    const tick = () => {
      const remaining = Math.max(0, deadline - Date.now());
      setRemainingMs(remaining);
      if (!remaining) {
        window.clearInterval(timer);
        toast.success(message);
      }
    };
    const reset = () => {
      window.clearInterval(timer);
      setRemainingMs(durationMs);
      if (resetOnFocusChange && (document.hidden || !document.hasFocus())) return;
      deadline = Date.now() + durationMs;
      timer = window.setInterval(tick, 1000);
    };

    reset();
    if (resetOnFocusChange) {
      window.addEventListener('blur', reset);
      window.addEventListener('focus', reset);
      document.addEventListener('visibilitychange', reset);
    }
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('blur', reset);
      window.removeEventListener('focus', reset);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [durationMs, message, resetOnFocusChange]);

  const { hours, minutes, seconds } = formatTimeParts(remainingMs);

  return (
    <Box
      sx={{
        background: (theme) =>
          `linear-gradient(90deg, ${theme.vars.palette.primary.main}, ${theme.vars.palette.info.main}, ${theme.vars.palette.primary.main})`,
        backgroundSize: '400% 400%',
        animation: 'problem-body-gradient 15s ease infinite',
        borderRadius: 2,
        boxShadow: (theme) => `0 0 5px ${theme.vars.palette.primary.main}`,
        color: 'common.white',
        px: 3,
        py: 2,
        '@keyframes problem-body-gradient': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      }}
    >
      <Stack direction="row" spacing={4} justifyContent="space-between">
        <Stack direction="column" spacing={0.5} alignItems="center">
          <Typography variant="h4" fontWeight={700} color="inherit">
            {hours}
          </Typography>
          <Typography variant="body2" color="inherit">
            {t('contests.timeLabels.hour')}
          </Typography>
        </Stack>
        <Stack direction="column" spacing={0.5} alignItems="center">
          <Typography variant="h4" fontWeight={700} color="inherit">
            {minutes}
          </Typography>
          <Typography variant="body2" color="inherit">
            {t('contests.timeLabels.minute')}
          </Typography>
        </Stack>
        <Stack direction="column" spacing={0.5} alignItems="center">
          <Typography variant="h4" fontWeight={700} color="inherit">
            {seconds}
          </Typography>
          <Typography variant="body2" color="inherit">
            {t('contests.timeLabels.second')}
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
};

const htmlBody =
  (width: number, height: number, background?: string) =>
  ({ problem, htmlSource }: CustomProblemBodyProps) => (
    <ProblemHtmlPreview
      problem={problem}
      htmlSource={htmlSource}
      width={width}
      height={height}
      background={background}
    />
  );

const DisabledButton = ({ second = false }: { second?: boolean }) => {
  const { t } = useTranslation();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = ref.current;
    if (!button) return;
    // React suppresses synthetic clicks on a disabled prop even after the player enables the DOM button.
    const reveal = () => {
      if (second) console.log(t('problems.detail.interactive.tagCountClue'));
      else console.log('1952');
    };
    button.addEventListener('click', reveal);
    const interval = window.setInterval(() => {
      button.disabled = true;
    }, 100);
    return () => {
      button.removeEventListener('click', reveal);
      window.clearInterval(interval);
    };
  }, [second, t]);

  return (
    <Button variant="contained" id="mustbeclicked" disabled ref={ref}>
      {t('problems.detail.interactive.click')}
    </Button>
  );
};

const Problem1623Body: FC<CustomProblemBodyProps> = () => {
  const { t } = useTranslation();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      audioRef.current?.play().catch(() => undefined);
    }, 2000);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <Stack direction="column" spacing={1} alignItems="flex-start">
      <Box
        component="img"
        alt={t('problems.detail.interactive.movieScene')}
        src="https://www.slashfilm.com/img/gallery/the-good-the-bad-and-the-ugly-ending-explained/intro-1645045469.jpg"
        sx={{ width: 300, maxWidth: '100%', height: 'auto', borderRadius: 1 }}
      />
      <audio
        controls
        ref={audioRef}
        style={{ maxWidth: '100%' }}
        src="/assets/audio/the-ugly.weba"
      />
    </Stack>
  );
};

const Problem1624Body: FC<CustomProblemBodyProps> = () => {
  const { t } = useTranslation();
  return (
    <Box
      component="img"
      alt={t('problems.detail.interactive.spiderManMeme')}
      src="https://images.news18.com/ibnlive/uploads/2021/12/spiderman-meme-16401651614x3.png"
      sx={{ width: 300, maxWidth: '100%', height: 'auto', borderRadius: 1 }}
    />
  );
};

const Problem1628Body: FC<CustomProblemBodyProps> = () => {
  useEffect(() => {
    console.log('Answer is 1628');
    console.warn('WARNING! Problem #3 eto swap');
  }, []);

  return null;
};

const HoverPuzzle = ({ moving = false }: { moving?: boolean }) => {
  const { t } = useTranslation();
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const move = () => setPosition({ top: randomInt(0, 101), left: randomInt(0, 101) });

  useEffect(() => {
    if (!moving) return;
    const interval = window.setInterval(move, 250);
    return () => window.clearInterval(interval);
  }, [moving]);

  return (
    <Box sx={{ position: 'relative', height: 540, maxWidth: 560 }}>
      <Tooltip title={moving ? 'KEPPEK' : 'A5k12UIc10'}>
        <Chip
          color="primary"
          label={t('problems.detail.interactive.hover')}
          tabIndex={0}
          onMouseEnter={moving ? undefined : move}
          sx={{
            position: 'absolute',
            top: `${position.top}%`,
            left: `${position.left}%`,
            transform: `translate(-${position.left}%, -${position.top}%)`,
          }}
        />
      </Tooltip>
    </Box>
  );
};

const Problem1633Body: FC<CustomProblemBodyProps> = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      audioRef.current?.play().catch(() => undefined);
    }, 100);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <audio controls ref={audioRef} style={{ maxWidth: '100%' }} src="/assets/audio/1633.mp3" />
  );
};

const Problem1634Body: FC<CustomProblemBodyProps> = () => {
  return (
    <Box
      component="video"
      controls
      sx={{ width: 350, maxWidth: '100%', height: 'auto', borderRadius: 1 }}
    >
      <source src="/assets/video/1634.mp4" type="video/mp4" />
    </Box>
  );
};

const Problem1635Body: FC<CustomProblemBodyProps> = () => {
  const { currentUser } = useAuth();
  const words = ['har', 'bir', 'odamda', 'bitta', 'bo`lak', 'bo`laklar', 'sonini', 'toping'];

  const index = useMemo(() => {
    const username: string | undefined = currentUser?.username;
    if (!username) return 7;

    let sum = 0;
    for (let i = 0; i < username.length; i++) {
      sum += username.charCodeAt(i);
    }
    return sum % words.length;
  }, [currentUser?.username]);

  return (
    <Typography variant="h6" fontWeight={700}>
      {words[index]}
    </Typography>
  );
};

const Problem1637Body: FC<CustomProblemBodyProps> = () => {
  const { t } = useTranslation();
  return <Typography>{t('problems.detail.missingStatementTask')}</Typography>;
};

const Problem1638Body: FC<CustomProblemBodyProps> = () => {
  const paragraphs = [
    `Salom. Biz yuqori intellektga ega shaxslarni qidiryapmiz. Buning uchun test ishlab chiqdik.`,
    `Ushbu yerda yashirin xabar bor. Uni toping va u sizga bizni qanday topishni ko\`rsatadi.`,
    `Biz hamma yo\`lni bosib o\`tishga muvaffaq bo\`lganlarni kutamiz.`,
    'Omad.',
    '1033',
  ];

  const highlightedChars: Record<number, number> = {
    0: 31,
    1: 39,
    2: 55,
  };

  return (
    <Box
      sx={{
        userSelect: 'none',
        bgcolor: '#000000',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        maxWidth: '100%',
        overflow: 'hidden',
        width: { xs: '100%', sm: 300 },
      }}
    >
      <Box sx={{ display: 'block', textAlign: 'center', pt: 3 }}>
        <Box
          component="img"
          height={90}
          src="https://avatars.dzeninfra.ru/get-zen_doc/759807/pub_5bc971d983474800aa9a3cc6_5bc9720387f84200aa150f11/scale_1200"
          alt=""
        />
      </Box>
      <Box>
        {paragraphs.map((text, paragraphIndex) => (
          <Typography
            key={paragraphIndex}
            component="p"
            sx={{
              color: '#fff',
              fontSize: '1rem',
              lineHeight: 1.6,
              m: 0,
              px: 2,
              pb: 3,
              whiteSpace: 'normal',
              overflowWrap: 'anywhere',
            }}
          >
            {Array.from(text).map((char, charIndex) => {
              const isHighlighted = highlightedChars[paragraphIndex] === charIndex + 1;

              return (
                <Box
                  key={`${paragraphIndex}-${charIndex}`}
                  component="span"
                  sx={{
                    fontSize: isHighlighted ? '1.05rem' : '1rem',
                    fontWeight: isHighlighted ? 500 : undefined,
                  }}
                >
                  {char === ' ' ? '\u00a0' : char}
                </Box>
              );
            })}
          </Typography>
        ))}
      </Box>
    </Box>
  );
};

const Problem1639Body: FC<CustomProblemBodyProps> = () => {
  return <CountdownBanner durationMs={1000 * 60 * 60} message="Oltinni tagi sabr!" />;
};

const Problem1737Body: FC<CustomProblemBodyProps> = () => {
  return (
    <>
      <Button
        id="button1737"
        sx={{ display: 'none' }}
        onClick={() => console.log('Answer: 9731456')}
      />
      <Typography>x</Typography>
    </>
  );
};

const Problem1842Body: FC<CustomProblemBodyProps> = () => {
  const magicString = 'Answer02102023';
  const [magicChar, setMagicChar] = useState('');

  useEffect(() => {
    const handleResize = () => {
      const index = Math.min(
        magicString.length - 1,
        Math.max(0, Math.trunc((window.innerWidth - 200) / 100)),
      );
      setMagicChar(magicString[index] ?? '');
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [magicString]);

  return (
    <Typography variant="h4" textAlign="center">
      {magicChar}
    </Typography>
  );
};

const Problem1843Body: FC<CustomProblemBodyProps> = () => {
  const [magicNumber, setMagicNumber] = useState(0);

  useEffect(() => {
    const originalClearInterval = window.clearInterval;
    const originalClearTimeout = window.clearTimeout;

    const noopIntervals: number[] = [];
    for (let i = 1; i <= 100; i++) {
      noopIntervals.push(window.setInterval(() => {}, 10000));
    }

    const intervalId = window.setInterval(() => {
      setMagicNumber(randomInt(1, 9));
    }, 100);

    const logIfMagic = (id: unknown) => {
      if (typeof id === 'number' && id === intervalId) {
        console.log('Answer: 1131');
      }
    };

    window.clearTimeout = (id) => {
      originalClearTimeout(id);
      logIfMagic(id);
    };

    window.clearInterval = (id) => {
      originalClearInterval(id);
      logIfMagic(id);
    };

    return () => {
      noopIntervals.forEach((id) => originalClearInterval(id));
      if (intervalId) {
        originalClearInterval(intervalId);
      }
      window.clearInterval = originalClearInterval;
      window.clearTimeout = originalClearTimeout;
    };
  }, []);

  return (
    <Typography variant="h4" textAlign="center">
      {magicNumber}
    </Typography>
  );
};

const Problem1870Body: FC<CustomProblemBodyProps> = ({ problem }) => {
  const { t } = useTranslation();
  const sample = problem.sampleTests?.[0];
  const [output, setOutput] = useState(sample?.output ?? '');
  const dayWidth = Number(sample?.input?.trim().split(/\s+/)[0]) || 235;
  const { days, invalid } = useMemo(() => {
    type EventBlock = { height: number; width: number; top: number; left: number };
    const days: EventBlock[][] = Array.from({ length: 7 }, () => []);
    let invalid = false;
    for (const row of output.split('\n')) {
      if (!row.trim()) continue;
      const fields = row.trim().split(/\s+/).map(Number);
      const [day, height, width, top, left] = fields;
      if (
        fields.length !== 5 ||
        !fields.every(Number.isSafeInteger) ||
        day < 1 ||
        day > 7 ||
        height <= 0 ||
        width <= 0 ||
        top < 0 ||
        left < 0 ||
        height + top > 24 * 60 ||
        width + left > dayWidth
      ) {
        invalid = true;
        continue;
      }
      days[day - 1].push({ height, width, top, left });
    }
    return { days, invalid };
  }, [dayWidth, output]);
  const height = Math.max(540, ...days.flat().map((block) => block.top + block.height));

  return (
    <Stack direction="column" spacing={2}>
      <TextField
        label={t('problems.detail.yourOutput')}
        value={output}
        onChange={(event) => setOutput(event.target.value)}
        fullWidth
        multiline
        rows={8}
        error={invalid}
        helperText={invalid ? t('problems.detail.eventFormat') : undefined}
      />
      <Box sx={{ overflowX: 'auto' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `52px repeat(${days.length}, ${dayWidth}px)`,
            gap: 1,
            width: 'max-content',
          }}
        >
          <Box sx={{ position: 'relative' }}>
            {Array.from({ length: 17 }, (_, i) => (
              <Typography
                key={i}
                variant="caption"
                color={i % 2 ? 'text.disabled' : 'text.primary'}
                sx={{ position: 'absolute', top: (i + 1) * 30, lineHeight: 1 }}
              >
                {9 + Math.floor(i / 2)}:{i % 2 ? '30' : '00'}
              </Typography>
            ))}
          </Box>
          {days.map((events, day) => (
            <Box
              key={day}
              sx={{
                position: 'relative',
                height,
                bgcolor: 'background.level1',
                outline: '1px dashed',
                outlineColor: 'divider',
              }}
            >
              {events.map((block, index) => (
                <Box
                  key={index}
                  style={block}
                  sx={{
                    position: 'absolute',
                    bgcolor: 'khaki',
                    border: '1px solid yellowgreen',
                    borderRadius: 1,
                  }}
                />
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Stack>
  );
};

const Problem1903Body: FC<CustomProblemBodyProps> = () => {
  return (
    <Box sx={{ width: '100%', maxWidth: 640 }}>
      <Swiper slidesPerView={3} spaceBetween={10} loop>
        {Array.from({ length: 10 }).map((_, index) => (
          <SwiperSlide key={index}>
            <Card
              sx={{
                height: 120,
                alignItems: 'center',
                justifyContent: 'center',
                display: 'flex',
                fontSize: 32,
                fontWeight: 700,
              }}
            >
              {index + 1}
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
};

const Problem1953Body = () => <HoverPuzzle moving />;

const Problem1954Body: FC<CustomProblemBodyProps> = () => {
  return <CountdownBanner durationMs={1000 * 60 * 60} resetOnFocusChange message="Reskep" />;
};

const Problem1966Body: FC<CustomProblemBodyProps> = () => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(false), 100);
    return () => window.clearTimeout(id);
  }, []);

  if (!visible) return null;

  return (
    <Stack direction="column" spacing={1}>
      <Typography>{t('problems.detail.nextMonthTask')}</Typography>
      <Typography
        component="pre"
        sx={{ fontFamily: 'monospace', bgcolor: 'background.level1', p: 1, borderRadius: 1 }}
      >
        {`const date = new Date("2023-02-10");
getNextMonth(date) // 2023-03-01`}
      </Typography>
    </Stack>
  );
};

const Problem2286Body: FC<CustomProblemBodyProps> = () => {
  const hashAnswer = (value: string) => {
    let hash = 5381;
    for (const char of value) {
      hash = ((hash << 5) + hash + char.charCodeAt(0)) | 0;
    }
    return hash;
  };

  const rows = [
    { length: 4, hash: 2089540408, start: 5 },
    { length: 8, hash: -153221092, start: 3 },
    { length: 8, hash: -256650921, start: 4 },
    { length: 11, hash: 1888577220, start: 0 },
    { length: 7, hash: -386565492, start: 5 },
  ];
  const columnCount = 12;
  const [values, setValues] = useState(() => rows.map(({ length }) => Array(length).fill('')));
  const inputRefs = useRef<Array<Array<HTMLInputElement | null>>>([]);

  const getRowState = (rowIndex: number) => {
    const normalized = values[rowIndex].join('');
    if (normalized.length < rows[rowIndex].length) return 'idle';
    if (hashAnswer(normalized) === rows[rowIndex].hash) {
      return 'correct';
    }
    return 'wrong';
  };

  const focusCell = (rowIndex: number, cellIndex: number) => {
    inputRefs.current[rowIndex]?.[cellIndex]?.focus();
  };

  const handleChange = (rowIndex: number, cellIndex: number, rawValue: string) => {
    const nextChar = rawValue
      .slice(-1)
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
    setValues((current) => {
      const next = current.map((row) => [...row]);
      next[rowIndex][cellIndex] = nextChar;
      return next;
    });
    if (nextChar && cellIndex + 1 < rows[rowIndex].length) {
      focusCell(rowIndex, cellIndex + 1);
    }
  };

  const handleKeyDown = (
    rowIndex: number,
    cellIndex: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Backspace' && !values[rowIndex][cellIndex] && cellIndex > 0) {
      event.preventDefault();
      focusCell(rowIndex, cellIndex - 1);
    }
    if (event.key === 'ArrowLeft' && cellIndex > 0) {
      event.preventDefault();
      focusCell(rowIndex, cellIndex - 1);
    }
    if (event.key === 'ArrowRight' && cellIndex + 1 < rows[rowIndex].length) {
      event.preventDefault();
      focusCell(rowIndex, cellIndex + 1);
    }
  };

  return (
    <Box sx={{ mt: 2, overflowX: 'auto' }}>
      <Box sx={{ overflowX: 'auto' }}>
        <Box
          sx={{
            minWidth: 540,
            display: 'grid',
            gap: 0.75,
          }}
        >
          {rows.map((row, rowIndex) => {
            const rowState = getRowState(rowIndex);
            return (
              <Box
                key={`row-${rowIndex}`}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                  gap: 0.75,
                }}
              >
                {Array.from({ length: columnCount }).map((_, columnIndex) => {
                  const letterIndex = columnIndex - row.start;
                  const hasLetter = letterIndex >= 0 && letterIndex < row.length;
                  const borderColor = !hasLetter
                    ? 'transparent'
                    : rowState === 'correct'
                      ? 'success.main'
                      : rowState === 'wrong'
                        ? 'error.main'
                        : 'divider';
                  const backgroundColor = !hasLetter
                    ? 'transparent'
                    : rowState === 'correct'
                      ? 'success.light'
                      : 'background.level1';

                  return (
                    <Box
                      key={`row-${rowIndex}-${columnIndex}`}
                      sx={{
                        aspectRatio: '1 / 1',
                        minHeight: 38,
                        borderRadius: 1.25,
                        border: hasLetter ? '2px solid' : '1px dashed transparent',
                        borderColor,
                        bgcolor: backgroundColor,
                        overflow: 'hidden',
                      }}
                    >
                      {hasLetter ? (
                        <Box
                          component="input"
                          ref={(element: HTMLInputElement | null) => {
                            if (!inputRefs.current[rowIndex]) {
                              inputRefs.current[rowIndex] = [];
                            }
                            inputRefs.current[rowIndex][letterIndex] = element;
                          }}
                          value={values[rowIndex][letterIndex] ?? ''}
                          onChange={(event: ChangeEvent<HTMLInputElement>) =>
                            handleChange(rowIndex, letterIndex, event.target.value)
                          }
                          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) =>
                            handleKeyDown(rowIndex, letterIndex, event)
                          }
                          onFocus={(event) => {
                            if (event.target instanceof HTMLInputElement) event.target.select();
                          }}
                          inputMode="text"
                          maxLength={1}
                          spellCheck={false}
                          autoComplete="off"
                          sx={{
                            width: '100%',
                            height: '100%',
                            border: 0,
                            outline: 0,
                            textAlign: 'center',
                            bgcolor: 'transparent',
                            color: 'text.primary',
                            fontSize: 18,
                            fontWeight: 800,
                            textTransform: 'uppercase',
                          }}
                        />
                      ) : null}
                    </Box>
                  );
                })}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
};

const Problem2293Body: FC<CustomProblemBodyProps> = ({ problem }) => {
  const formula = 'f(a,b,c)=a^2+b^2+c^2+2ab+2bc+2ca';
  const storageKey = 'problem-2293-formula-progress';
  const loadKey = 'problem-2293-formula-load';
  const [visibleChar, setVisibleChar] = useState(formula[0]);

  useEffect(() => {
    const marker = `${problem.id}-${performance.timeOrigin}`;
    const nextIndex = (stored: number, repeated: boolean) => {
      if (!Number.isInteger(stored) || stored < 0 || stored >= formula.length) return 0;
      return repeated ? stored : (stored + 1) % formula.length;
    };
    try {
      const stored = Number(localStorage.getItem(storageKey) ?? -1);
      const repeated = sessionStorage.getItem(loadKey) === marker;
      const next = nextIndex(stored, repeated);
      setVisibleChar(formula[next]);
      if (!repeated || stored !== next) {
        localStorage.setItem(storageKey, String(next));
        sessionStorage.setItem(loadKey, marker);
      }
    } catch {
      // History entries survive a reload even when web storage is disabled.
      const state = window.history.state;
      const next = nextIndex(state?.[storageKey], state?.[loadKey] === marker);
      setVisibleChar(formula[next]);
      window.history.replaceState({ ...state, [storageKey]: next, [loadKey]: marker }, '');
    }
  }, [problem.id]);

  return (
    <Box
      sx={{
        mt: 2,
        p: 2,
        borderRadius: 2,
        bgcolor: 'background.level1',
        border: '1px solid',
        borderColor: 'divider',
        fontFamily: 'monospace',
        fontSize: { xs: 18, md: 22 },
        letterSpacing: '0.04em',
        wordBreak: 'break-all',
      }}
    >
      {visibleChar}
    </Box>
  );
};

const Problem2294Body: FC<CustomProblemBodyProps> = () => {
  const { t } = useTranslation();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const first = window.setTimeout(() => setStage(1), 10_000);
    const second = window.setTimeout(() => setStage(2), 40_000);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, []);

  if (stage === 0) return null;
  return (
    <Stack direction="column" spacing={1.5} sx={{ mt: 1 }}>
      <Typography>{t('problems.detail.aprilTask')}</Typography>
      {stage >= 2 && <Typography>{t('problems.detail.aprilLength')}</Typography>}
    </Stack>
  );
};

const CUSTOM_COMPONENTS: Record<number, FC<CustomProblemBodyProps>> = {
  1615: () => <DisabledButton />,
  1623: Problem1623Body,
  1624: Problem1624Body,
  1628: Problem1628Body,
  1630: () => <HoverPuzzle />,
  1631: () => <DisabledButton second />,
  1633: Problem1633Body,
  1634: Problem1634Body,
  1635: Problem1635Body,
  1637: Problem1637Body,
  1638: Problem1638Body,
  1639: Problem1639Body,
  1703: htmlBody(285, 320),
  1733: htmlBody(300, 300),
  1734: htmlBody(285, 320),
  1735: htmlBody(200, 250),
  1736: htmlBody(300, 300, '#f8f8f8'),
  1737: Problem1737Body,
  1739: htmlBody(300, 200),
  1740: htmlBody(300, 200),
  1741: htmlBody(400, 200),
  1742: htmlBody(400, 300),
  1743: htmlBody(400, 300),
  1744: htmlBody(300, 200),
  1840: htmlBody(300, 200, '#f8f8f8'),
  1841: htmlBody(300, 200, '#2a2a8b'),
  1842: Problem1842Body,
  1843: Problem1843Body,
  1869: () => <ProblemTilePuzzle />,
  1870: Problem1870Body,
  1903: Problem1903Body,
  1905: () => <ProblemTilePuzzle weighted />,
  1953: Problem1953Body,
  1954: Problem1954Body,
  1966: Problem1966Body,
  2286: Problem2286Body,
  2293: Problem2293Body,
  2294: Problem2294Body,
};

export const CustomProblemBody = (props: CustomProblemBodyProps) => {
  const Component = CUSTOM_COMPONENTS[props.problem.id];
  return Component ? <Component {...props} /> : null;
};
