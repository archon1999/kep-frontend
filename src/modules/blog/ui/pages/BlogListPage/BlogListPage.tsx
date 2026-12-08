import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Button, Stack } from '@mui/material';
import { resources } from 'app/routes/resources';
import { PAGE_SIZE, useBlogListPage } from 'modules/blog/application/hooks/useBlogListPage';
import BlogFilters from 'modules/blog/ui/shared/components/BlogFilters';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import PatternArtwork from 'shared/components/common/PatternArtwork';
import { RouteListPagination } from 'shared/components/sections/common/FramedListPage';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import BlogFeed from './components/BlogFeed';

const BlogListPage = () => {
  const {
    state,
    setField,
    isLoading,
    error,
    mutate,
    authors,
    topics,
    filters,
    posts,
    total,
    handleFilterChange,
    handleResetFilters,
    hasActiveFilters,
    showLead,
  } = useBlogListPage();

  const { t } = useTranslation();

  return (
    <FramedPage>
      <PageHeader
        variant="detail"
        title={t('blog.title')}
        subtitle={t('blog.subtitle')}
        sx={{
          '&&.kep-page-detail': {
            flexWrap: 'nowrap',
            gap: 1.5,
            '& .kep-page-header-actions': { width: 'auto', flexShrink: 0 },
            '& .kep-page-hero-copy > p': { display: { xs: 'none', sm: 'block' } },
          },
        }}
        actionComponent={
          <Stack direction="row" alignItems="center" gap={2}>
            <PatternArtwork
              kind="writing"
              sx={{ width: 148, display: { xs: 'none', md: 'block' } }}
            />
            <Button
              component={RouterLink}
              to={resources.BlogCreate}
              variant="contained"
              startIcon={<IconifyIcon icon="mdi:pencil-outline" fontSize={18} />}
            >
              {t('blog.writeArticle')}
            </Button>
          </Stack>
        }
      />
      <BlogFilters
        filters={filters}
        authors={authors}
        topics={topics}
        onChange={handleFilterChange}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
        totalPosts={isLoading || error ? undefined : total}
      />
      {error ? (
        <EmptyState
          kind="error"
          title={t('blog.loadError')}
          action={
            <Button variant="outlined" onClick={() => void mutate()}>
              {t('common.retry')}
            </Button>
          }
        />
      ) : isLoading || posts.length ? (
        <BlogFeed posts={posts} showLead={showLead} loading={isLoading} />
      ) : (
        <EmptyState
          kind="blog"
          title={t('blog.empty.title')}
          description={t('blog.empty.subtitle')}
          action={
            hasActiveFilters ? (
              <Button variant="outlined" onClick={handleResetFilters}>
                {t('blog.clearFilters')}
              </Button>
            ) : (
              <Button component={RouterLink} to={resources.BlogCreate} variant="contained">
                {t('blog.writeArticle')}
              </Button>
            )
          }
        />
      )}
      <RouteListPagination
        page={state.page}
        count={Math.ceil(total / PAGE_SIZE)}
        onChange={(page) => setField('page', page)}
        disabled={isLoading || Boolean(error)}
      />
    </FramedPage>
  );
};
export default BlogListPage;
