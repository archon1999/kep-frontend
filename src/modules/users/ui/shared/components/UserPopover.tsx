import {
  Fragment,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { Box, Popover, Skeleton } from '@mui/material';
import type { PopoverActions } from '@mui/material/Popover';
import { overlayPaperStyles } from 'app/theme/styles/overlays';

const UserPopoverContent = lazy(() => import('./UserPopoverContent'));

export interface UserPopoverProps {
  username: string;
  children?: ReactNode;
  countryCode?: string;
  fullName?: string;
  avatar?: string;
  streak?: number | null;
  sx?: object;
  onViewDetails?: () => void;
}

const UserPopover = ({ username, children, sx = {}, ...details }: UserPopoverProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const popoverId = useId();
  const close = () => setAnchorEl(null);
  if (!username?.trim()) return <>{children}</>;
  return (
    <>
      <Box
        component="span"
        role="button"
        tabIndex={0}
        aria-label={username}
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchorEl)}
        aria-controls={anchorEl ? popoverId : undefined}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setAnchorEl(event.currentTarget);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            setAnchorEl(event.currentTarget);
          }
        }}
        sx={{
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          minWidth: 0,
          maxWidth: '100%',
          verticalAlign: 'baseline',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 4,
          },
          ...sx,
        }}
      >
        {children ?? username}
      </Box>
      {anchorEl && (
        <UserPopoverPanel
          {...details}
          username={username}
          anchorEl={anchorEl}
          popoverId={popoverId}
          close={close}
        />
      )}
    </>
  );
};

type PanelAnchor =
  | { anchorEl: Element; position?: never }
  | { position: { top: number; left: number }; anchorEl?: never };

const UserPopoverPanel = ({
  username,
  close,
  popoverId,
  anchorEl,
  position,
  ...details
}: UserPopoverProps & PanelAnchor & { popoverId?: string; close: () => void }) => {
  const action = useRef<PopoverActions>(null);
  const [paper, setPaper] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!paper) return;
    // Reposition when the lazy profile or ratings replace their placeholders.
    const observer = new ResizeObserver(() => action.current?.updatePosition());
    observer.observe(paper);
    return () => observer.disconnect();
  }, [paper]);

  return (
    <Popover
      action={action}
      open
      container={() => document.fullscreenElement ?? document.body}
      anchorReference={position ? 'anchorPosition' : 'anchorEl'}
      anchorEl={anchorEl}
      anchorPosition={position}
      onClose={close}
      onClick={(event) => event.stopPropagation()}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{
        paper: {
          id: popoverId,
          ref: setPaper,
          role: 'dialog',
          'aria-label': username,
          sx: (theme) => ({
            ...overlayPaperStyles(theme),
            width: 360,
            maxWidth: 'calc(100vw - 32px)',
            maxHeight: 'calc(100dvh - 32px)',
            overflowY: 'auto',
          }),
        },
      }}
    >
      <Suspense fallback={<Skeleton variant="rectangular" height={330} />}>
        <UserPopoverContent {...details} username={username} close={close} />
      </Suspense>
    </Popover>
  );
};

// Canvas labels have no DOM element, and autocomplete rows unmount on blur.
export const usePositionedUserPopover = () => {
  const [preview, setPreview] = useState<{
    username: string;
    position: { left: number; top: number };
  } | null>(null);
  const id = useId();
  const show = useCallback((username: string, left: number, top: number) => {
    if (username) setPreview({ username, position: { left, top } });
  }, []);
  const trigger = (username: string) => ({
    role: 'button',
    tabIndex: 0,
    'aria-haspopup': 'dialog' as const,
    'aria-label': username,
    'aria-expanded': preview?.username === username,
    'aria-controls': preview?.username === username ? id : undefined,
    onClick: (event: MouseEvent<Element>) => {
      event.preventDefault();
      event.stopPropagation();
      show(username, event.clientX, event.clientY);
    },
    onKeyDown: (event: KeyboardEvent<Element>) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      event.stopPropagation();
      const rect = event.currentTarget.getBoundingClientRect();
      show(username, rect.left, rect.bottom);
    },
  });
  return {
    trigger,
    show,
    open: Boolean(preview),
    panel: preview && (
      <UserPopoverPanel {...preview} popoverId={id} close={() => setPreview(null)} />
    ),
  };
};

export const UserMention = ({
  username,
  text,
  avatar,
  onViewDetails,
}: Pick<UserPopoverProps, 'username' | 'avatar' | 'onViewDetails'> & { text: string }) => {
  const start = username ? text.indexOf(username) : -1;
  if (start < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, start)}
      <UserPopover username={username} avatar={avatar} onViewDetails={onViewDetails} />
      {text.slice(start + username.length)}
    </>
  );
};

export const UserPopoverList = ({
  members,
}: {
  members: { username: string; avatar?: string | null }[];
}) => (
  <>
    {members.map(({ username, avatar }, index) => (
      <Fragment key={username}>
        {index > 0 && ', '}
        <UserPopover username={username} avatar={avatar ?? undefined} sx={{ display: 'inline' }} />
      </Fragment>
    ))}
  </>
);

export default UserPopover;
