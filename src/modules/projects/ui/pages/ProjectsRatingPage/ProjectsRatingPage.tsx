import { useTranslation } from 'react-i18next';
import { Box, Button, Stack, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { contentInsetSx } from 'app/theme/styles/content';
import { useProjectsRatingPage } from 'modules/projects/application/hooks/useProjectsRatingPage';
import DebouncedTextField from 'shared/components/common/DebouncedTextField';
import EmptyState from 'shared/components/common/EmptyState';
import SearchTextField from 'shared/components/common/SearchTextField';
import { ListLoadError, ListToolbar } from 'shared/components/sections/common/FramedListPage';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import ProjectsRatingTable from './components/ProjectsRatingTable';

const ProjectsRatingPage = () => {
  const { t } = useTranslation();
  const { query, search, setSearch, currentUser, paginationModel, onPaginationModelChange } =
    useProjectsRatingPage();
  const hasSearch = Boolean(search.trim());
  const empty = !query.isLoading && !query.error && !query.data?.data.length;

  return (
    <FramedPage>
      <PageHeader title={t('projects.rating.title')} backTo={resources.Projects} />
      <Box sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="label" color="text.secondary" component="p" sx={{ mb: 1 }}>
          {t('projects.rating.maximum')}
        </Typography>
        <Stack
          direction="row"
          gap={{ xs: 1.5, sm: 4 }}
          sx={{ mb: 1.5, justifyContent: { xs: 'space-between', sm: 'flex-start' } }}
        >
          {[
            ['junior', 100],
            ['juniorPlus', 200],
            ['middle', 300],
          ].map(([level, points]) => (
            <Stack
              key={level}
              direction={{ xs: 'column', sm: 'row' }}
              gap={{ xs: 0.5, sm: 1 }}
              alignItems="baseline"
            >
              <Typography variant="body2" color="text.secondary">
                {t(`projects.rating.levels.${level}`)}
              </Typography>
              <Typography variant="metric" sx={{ fontSize: 22 }}>
                {points}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>
      <ListToolbar>
        <DebouncedTextField
          textFieldComponent={SearchTextField}
          value={search}
          onValueChange={setSearch}
          placeholder={t('projects.rating.search')}
          sx={{ width: { xs: '100%', sm: 360 } }}
        />
      </ListToolbar>
      {query.error ? (
        <ListLoadError onRetry={() => void query.mutate()} />
      ) : empty ? (
        <EmptyState
          kind="competitions"
          title={t(hasSearch ? 'projects.rating.emptySearchTitle' : 'projects.rating.emptyTitle')}
          description={t(
            hasSearch ? 'projects.rating.emptySearch' : 'projects.rating.emptyDescription',
          )}
          action={
            hasSearch ? (
              <Button onClick={() => setSearch('')}>{t('projects.clearFilters')}</Button>
            ) : undefined
          }
        />
      ) : (
        <ProjectsRatingTable
          rows={query.data?.data ?? []}
          total={query.data?.total ?? 0}
          loading={query.isLoading}
          currentUsername={currentUser?.username}
          paginationModel={paginationModel}
          onPaginationModelChange={onPaginationModelChange}
        />
      )}
    </FramedPage>
  );
};

export default ProjectsRatingPage;
