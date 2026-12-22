import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { contentGridSx, contentInsetSx } from 'app/theme/styles/content';
import type {
  UserProfileAbout,
  UserSocialLinks,
} from 'modules/users/domain/entities/user-profile.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import { kepIcons } from 'shared/config/icons';
import { decodeHtmlEntities } from 'shared/lib/html';
import { formatDecimal } from 'shared/lib/numberFormat';
import ProfileDetails from './ProfileDetails';
import { newestFirst, percentage } from './profileDisplay';
import UserFollowersCard from './user-profile/UserFollowersCard';
import { formatProfileCount } from './user-profile/formatProfileCount';

const ProfileOverview = ({
  about,
  social,
  username,
  isOwner,
}: {
  about?: UserProfileAbout;
  social?: UserSocialLinks;
  username: string;
  isOwner: boolean;
}) => {
  const { t, i18n } = useTranslation();
  const bio = decodeHtmlEntities(
    (about?.profileInfo?.bio ?? '')
      .replace(/<\/(?:p|div)>|<br\s*\/?>/gi, '\n')
      .replace(/<[^>]*>/g, ''),
  ).trim();
  const skills = (about?.skills ?? [])
    .filter((item) => item.name.trim())
    .sort((a, b) => b.level - a.level);
  const technologies = (about?.technologies ?? []).filter((item) => item.text.trim());
  const experience = [
    {
      key: 'workExperience',
      icon: kepIcons.project,
      items: newestFirst(about?.workExperiences ?? []).map((work) => ({
        ...work,
        title: work.company,
        subtitle: work.jobTitle,
      })),
    },
    {
      key: 'education',
      icon: 'mdi:school-outline',
      items: newestFirst(about?.educations ?? []).map((education) => ({
        ...education,
        title: education.organization,
        subtitle: education.degree,
      })),
    },
  ]
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.title.trim() || item.subtitle.trim()),
    }))
    .filter((section) => section.items.length);
  const hasOverview = Boolean(bio || skills.length || technologies.length || experience.length);
  const edit = isOwner ? (
    <Button
      component={RouterLink}
      to={resources.SettingsInformation}
      size="small"
      startIcon={<IconifyIcon icon="mdi:pencil-outline" />}
    >
      {t('users.profile.editProfile')}
    </Button>
  ) : undefined;
  const lang = i18n.language.split('-')[0];
  const details = <ProfileDetails about={about} social={social} action={!bio ? edit : undefined} />;
  const wideFollowers =
    hasOverview && !experience.length && !technologies.length && skills.length <= 4;
  return (
    <Box
      sx={{
        ...contentGridSx,
        gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.5fr) minmax(320px,1fr)' },
        '&:has(> aside:empty)': { gridTemplateColumns: 'minmax(0,1fr)' },
      }}
    >
      {hasOverview ? (
        <Box sx={{ '& > section + section': { borderTop: 1, borderColor: 'divider' } }}>
          {bio && (
            <Box component="section">
              <SectionHeader
                compact
                icon="mdi:text-box-outline"
                title={t('users.profile.about')}
                action={edit}
              />
              <Typography
                variant="body1"
                sx={{
                  ...contentInsetSx,
                  py: 2.25,
                  maxWidth: '78ch',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-line',
                  overflowWrap: 'anywhere',
                }}
              >
                {bio}
              </Typography>
            </Box>
          )}
          {skills.length > 0 && (
            <Box component="section">
              <SectionHeader
                compact
                icon="mdi:chart-box-outline"
                title={formatProfileCount(t('users.profile.skills'), skills.length, i18n.language)}
              />
              <Box
                component="ul"
                sx={{
                  ...contentInsetSx,
                  m: 0,
                  listStyle: 'none',
                  display: 'grid',
                  gridTemplateColumns:
                    skills.length === 1
                      ? 'minmax(0,1fr)'
                      : 'repeat(auto-fit,minmax(min(100%, 15rem),1fr))',
                  columnGap: 4,
                  rowGap: 2.5,
                }}
              >
                {skills.map((skill) => {
                  const level = percentage(Number(skill.level));
                  const name =
                    (lang === 'uz' || lang === 'ru' || lang === 'en'
                      ? skill.labels?.[lang]
                      : undefined) || skill.name;
                  return (
                    <Box
                      component="li"
                      key={skill.id ?? (skill.slug || skill.name)}
                      sx={{ minWidth: 0 }}
                    >
                      <Stack
                        direction="row"
                        alignItems="baseline"
                        justifyContent="space-between"
                        gap={1.5}
                        sx={{ mb: 0.8 }}
                      >
                        <Typography
                          variant="body2"
                          fontWeight={500}
                          sx={{ overflowWrap: 'anywhere' }}
                        >
                          {name}
                        </Typography>
                        <Typography
                          variant="metric"
                          sx={{ fontSize: 18, color: 'primary.main', whiteSpace: 'nowrap' }}
                        >
                          {formatDecimal(level, 2, i18n.language)}%
                        </Typography>
                      </Stack>
                      <LinearProgress
                        value={level}
                        variant="determinate"
                        aria-label={name}
                        sx={{ height: 4, borderRadius: 0, bgcolor: 'action.selected' }}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}
          {technologies.length > 0 && (
            <Box component="section">
              <SectionHeader
                compact
                icon={kepIcons.problem}
                title={t('users.profile.technologies')}
              />
              <Stack
                component="ul"
                direction="row"
                flexWrap="wrap"
                sx={{
                  ...contentInsetSx,
                  py: 2,
                  m: 0,
                  listStyle: 'none',
                  columnGap: 3.5,
                  rowGap: 1.75,
                }}
              >
                {technologies.map((tech) => (
                  <Stack
                    component="li"
                    key={tech.text + '-' + tech.devIconClass}
                    direction="row"
                    gap={1}
                    alignItems="center"
                    sx={{ minWidth: 0 }}
                  >
                    {tech.devIconClass && (
                      <Box
                        component="i"
                        aria-hidden="true"
                        className={tech.devIconClass}
                        sx={{ fontSize: 22, color: 'primary.main' }}
                      />
                    )}
                    <Typography variant="body2" fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>
                      {tech.text}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}
          {experience.map((section) => (
            <Box component="section" key={section.key}>
              <SectionHeader
                compact
                icon={section.icon}
                title={t('users.profile.' + section.key)}
              />
              <Box component="ol" sx={{ ...contentInsetSx, m: 0, listStyle: 'none' }}>
                {section.items.map((item, index) => {
                  const period =
                    item.fromYear && item.fromYear !== item.toYear
                      ? item.fromYear + ' – ' + (item.toYear ?? t('users.profile.timeline.present'))
                      : item.toYear;
                  return (
                    <Box
                      component="li"
                      key={item.title + '-' + index}
                      sx={{
                        pl: 2.5,
                        position: 'relative',
                        '&:not(:last-child)': {
                          pb: 2.75,
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 10,
                            bottom: -10,
                            left: 3,
                            width: '1px',
                            bgcolor: 'divider',
                          },
                        },
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: 8,
                          width: 7,
                          height: 7,
                          bgcolor: 'primary.main',
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="baseline"
                        flexWrap="wrap"
                        justifyContent="space-between"
                        columnGap={2}
                        rowGap={0.25}
                      >
                        <Typography
                          variant="body1"
                          fontWeight={600}
                          sx={{ overflowWrap: 'anywhere' }}
                        >
                          {item.title || item.subtitle}
                        </Typography>
                        {period && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {period}
                          </Typography>
                        )}
                      </Stack>
                      {item.title && item.subtitle && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5, overflowWrap: 'anywhere' }}
                        >
                          {item.subtitle}
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        details
      )}
      <Box
        component="aside"
        sx={{
          '&:empty': { display: 'none' },
          '& > section + section': { borderTop: 1, borderColor: 'divider' },
        }}
      >
        {hasOverview && details}
        {!wideFollowers && <UserFollowersCard username={username} />}
      </Box>
      {wideFollowers && <UserFollowersCard username={username} wide />}
    </Box>
  );
};
export default ProfileOverview;
