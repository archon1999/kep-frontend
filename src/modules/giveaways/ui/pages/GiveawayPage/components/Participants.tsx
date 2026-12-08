import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, Box, Chip, Stack, Typography } from '@mui/material';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import DebouncedTextField from 'shared/components/common/DebouncedTextField';
import { ListPagination } from 'shared/components/sections/common/FramedListPage';
import type { Participant } from '../../../../domain/entities/giveaway.types';

export default function Participants({
  users,
  username,
}: {
  users: Participant[];
  username: string;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const term = search.trim().toLowerCase();
  const filtered = users.filter((person) => person.username.toLowerCase().includes(term));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / 24)));
  return (
    <Box className="giveaway-panel" sx={{ p: { xs: 2.5, md: 3.5 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        gap={2}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
      >
        <Stack direction="row" gap={1.5} alignItems="center">
          <Typography variant="h6" fontWeight={800}>
            {t('giveaways.participants')}
          </Typography>
          <Chip size="small" label={users.length} />
        </Stack>
        <DebouncedTextField
          size="small"
          label={t('giveaways.search')}
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
      </Stack>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 1.5,
          mt: 3,
        }}
      >
        {filtered.slice((currentPage - 1) * 24, currentPage * 24).map((person) => (
          <Stack
            key={person.id}
            direction="row"
            alignItems="center"
            gap={1}
            sx={{
              p: 1.5,
              borderRadius: 0,
              bgcolor: person.username === username ? 'action.selected' : 'transparent',
              borderBottom: '1px solid',
              borderColor: 'divider',
              minWidth: 0,
            }}
          >
            <UserPopover username={person.username} avatar={person.avatar ?? undefined}>
              <Stack
                component="span"
                direction="row"
                gap={1}
                alignItems="center"
                sx={{ minWidth: 0 }}
              >
                <Avatar
                  src={person.avatar ?? undefined}
                  alt={person.username}
                  sx={{ width: 32, height: 32, fontSize: 12 }}
                >
                  {person.username.slice(0, 2).toUpperCase()}
                </Avatar>
                <Typography noWrap variant="body2" fontWeight={600}>
                  {person.username}
                </Typography>
              </Stack>
            </UserPopover>
            {person.username === username && (
              <Chip size="small" color="success" label={t('giveaways.you')} />
            )}
          </Stack>
        ))}
      </Box>
      {!filtered.length && (
        <Typography color="text.secondary" sx={{ py: 3 }}>
          {t(users.length ? 'giveaways.noMatches' : 'giveaways.noEntriesYet')}
        </Typography>
      )}
      {filtered.length > 24 && (
        <ListPagination
          count={Math.ceil(filtered.length / 24)}
          page={currentPage}
          onChange={setPage}
        />
      )}
    </Box>
  );
}
