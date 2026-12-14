import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Link, Stack, Typography } from '@mui/material';
import { contentInsetSx } from 'app/theme/styles/content';
import type {
  UserProfileAbout,
  UserSocialLinks,
} from 'modules/users/domain/entities/user-profile.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import { kepIcons } from 'shared/config/icons';
import { createCalendarDateFormatter } from 'shared/lib/calendarDateFormat';
import { getCountryLabel } from 'shared/utils/country';
import { profileWebsite } from './profileDisplay';

const external = { target: '_blank', rel: 'noopener noreferrer', underline: 'hover' } as const;

const ProfileDetails = ({
  about,
  social,
  action,
}: {
  about?: UserProfileAbout;
  social?: UserSocialLinks;
  action?: ReactNode;
}) => {
  const { t, i18n } = useTranslation();
  const info = about?.profileInfo;
  const telegram = social?.telegram
    ?.trim()
    .replace(/^(?:https?:\/\/)?t\.me\//i, '')
    .replace(/^@+/, '')
    .replace(/\/$/, '');
  const codeforces = social?.codeforcesHandle?.trim();
  const website = profileWebsite(info?.website);
  const email = info?.emailVisible === false ? undefined : info?.email?.trim();
  const dates = createCalendarDateFormatter(i18n.language, 'date');
  const formatDate = (raw?: string) => {
    if (!raw) return undefined;
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw + 'T00:00:00' : raw);
    return Number.isNaN(date.valueOf()) ? undefined : dates.format(date);
  };
  const rows: Array<{ key: string; icon: string; value?: ReactNode }> = [
    {
      key: 'fullName',
      icon: 'mdi:account-outline',
      value: [about?.generalInfo?.firstName, about?.generalInfo?.lastName]
        .filter(Boolean)
        .join(' ')
        .trim(),
    },
    {
      key: 'lives',
      icon: 'mdi:map-marker-outline',
      value: [getCountryLabel(info?.country, i18n.language), info?.region]
        .filter(Boolean)
        .join(', '),
    },
    { key: 'wasBorn', icon: kepIcons.birthday, value: formatDate(info?.dateOfBirth) },
    { key: 'joined', icon: 'mdi:calendar-check-outline', value: formatDate(info?.dateJoined) },
    {
      key: 'email',
      icon: kepIcons.email,
      value: email && (
        <Link href={'mailto:' + email} underline="hover">
          {email}
        </Link>
      ),
    },
    {
      key: 'website',
      icon: 'mdi:web',
      value: website ? (
        <Link href={website} {...external}>
          {info?.website
            ?.trim()
            .replace(/^https?:\/\//i, '')
            .replace(/\/$/, '')}
        </Link>
      ) : (
        info?.website?.trim()
      ),
    },
    {
      key: 'telegram',
      icon: 'mdi:send-outline',
      value: telegram && (
        <Link href={'https://t.me/' + encodeURIComponent(telegram)} {...external}>
          @{telegram}
        </Link>
      ),
    },
    {
      key: 'codeforces',
      icon: 'mdi:chart-bar',
      value: codeforces && (
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Link
            href={'https://codeforces.com/profile/' + encodeURIComponent(codeforces)}
            {...external}
          >
            {codeforces}
          </Link>
          {social?.codeforcesBadge && (
            <Box
              component="img"
              src={social.codeforcesBadge}
              alt={codeforces}
              sx={{ height: 20, maxWidth: 120, objectFit: 'contain' }}
            />
          )}
        </Stack>
      ),
    },
  ].filter((row) => Boolean(row.value));

  return (
    <Box component="section">
      <SectionHeader
        compact
        icon={kepIcons.profile}
        title={t('users.profile.personal.title')}
        action={action}
      />
      {rows.length ? (
        <Box component="dl" sx={{ ...contentInsetSx, py: 0.5, m: 0, containerType: 'inline-size' }}>
          {rows.map(({ key, icon, value }) => (
            <Box
              key={key}
              sx={{
                display: 'grid',
                gridTemplateColumns: '18px minmax(0,1fr)',
                alignItems: 'baseline',
                columnGap: 1.25,
                rowGap: 0.35,
                py: 1.55,
                '& + &': { borderTop: 1, borderColor: 'divider' },
                '@container (min-width: 360px)': {
                  gridTemplateColumns: '18px minmax(0, 0.78fr) minmax(0, 1.4fr)',
                },
              }}
            >
              <IconifyIcon
                icon={icon}
                aria-hidden="true"
                sx={{ alignSelf: 'start', fontSize: 17, mt: 0.25, color: 'text.secondary' }}
              />
              <Typography component="dt" variant="body2" color="text.secondary">
                {t('users.profile.personal.' + key)}
              </Typography>
              <Box
                component="dd"
                sx={{
                  m: 0,
                  gridColumn: '-2 / -1',
                  fontSize: 14,
                  fontWeight: 500,
                  lineHeight: 1.55,
                  overflowWrap: 'anywhere',
                }}
              >
                {value}
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={contentInsetSx}>
          {t('users.profile.noDetails')}
        </Typography>
      )}
    </Box>
  );
};
export default ProfileDetails;
