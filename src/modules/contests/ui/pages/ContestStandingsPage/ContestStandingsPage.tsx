import { Suspense, lazy, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button } from '@mui/material';
import { useContestStandingsPage } from 'modules/contests/application/hooks/useContestStandingsPage';
import { ContestStatus } from 'modules/contests/domain/entities/contest-status';
import { ContestantEntity } from 'modules/contests/domain/entities/contestant.entity';
import ContestPageHeader from 'modules/contests/ui/shared/components/ContestPageHeader';
import ContestPageLayout from 'modules/contests/ui/shared/components/ContestPageLayout';
import ContestStandingsCountdown from 'modules/contests/ui/shared/components/ContestStandingsCountdown';
import {
  contestHasPenalties,
  contestUsesRating,
} from 'modules/contests/ui/shared/utils/contestType';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import DialogLoading from 'shared/components/loading/DialogLoading';
import { formatDateTime } from 'shared/lib/dateTime';
import ContestStandingsControls from './components/ContestStandingsControls';
import ContestStandingsTable from './components/ContestStandingsTable';
import presentationStyles from './components/PublicStandingsPresentation.module.css';
import { useStandingsPresentation } from './components/useStandingsPresentation';
import ContestExclusionDialog from './dialogs/ContestExclusionDialog';

const ContestantResultsDialog = lazy(() => import('./ContestantResultsDialog'));
const ContestResolverDialog = lazy(() => import('./dialogs/ContestResolverDialog'));
const ContestReplayDialog = lazy(() => import('./dialogs/ContestReplayDialog'));

const ContestStandingsPage = () => {
  const { t } = useTranslation();
  const {
    contestId,
    contest,
    isContestLoading,
    error,
    showingPreviousResults,
    refresh,
    contestProblems,
    contestFilters,
    selectedFilter,
    contestantSearch,
    followingOnly,
    officialOnly,
    activeFiltersCount,
    participantUsername,
    participantTarget,
    standingsPage,
    contestants,
    total,
    isLoading,
    paginationModel,
    onPaginationModelChange,
    currentUsername,
    canModerate,
    canSelectFinalists,
    onFiltersChange,
    onClearFilters,
  } = useContestStandingsPage();
  const [selectedContestant, setSelectedContestant] = useState<ContestantEntity | null>(null);
  const [moderation, setModeration] = useState<{
    contestId: number;
    contestant: ContestantEntity;
  } | null>(null);
  const moderationTarget = moderation?.contestId === contestId ? moderation?.contestant : null;
  const openModeration = useCallback(
    (contestant: ContestantEntity) => {
      if (contestId) setModeration({ contestId, contestant });
    },
    [contestId],
  );
  const presentation = useStandingsPresentation();
  const [resolverOpen, setResolverOpen] = useState(false);
  const [replayOpen, setReplayOpen] = useState(false);
  const [resultsRequested, setResultsRequested] = useState(false);
  const selectedContestantId =
    selectedContestant?.rowType !== 'upsolve' ? selectedContestant?.id : undefined;
  return (
    <ContestPageLayout
      flush
      error={error}
      header={
        <ContestPageHeader
          title={contest?.title ?? t('contests.tabs.standings')}
          contest={contest}
          contestId={contestId}
          isRated={contestUsesRating(contest?.type, contest?.isRated)}
          isLoading={isContestLoading}
          actions={
            <ContestStandingsControls
              contest={contest}
              contestFilters={contestFilters}
              selectedFilter={selectedFilter}
              contestantSearch={contestantSearch}
              followingOnly={followingOnly}
              officialOnly={officialOnly}
              activeFiltersCount={activeFiltersCount}
              onFiltersChange={onFiltersChange}
              onClearFilters={onClearFilters}
              canSelectFinalists={canSelectFinalists}
              onResolver={() => setResolverOpen(true)}
              onReplay={() => setReplayOpen(true)}
              onPresentation={presentation.enter}
            />
          }
        />
      }
    >
      {showingPreviousResults && (
        <Alert
          severity="warning"
          action={<Button onClick={() => void refresh()}>{t('common.retry')}</Button>}
        >
          {t('contests.detail.standingsRefreshFailed')}
        </Alert>
      )}
      {contest?.standingsFrozen && (
        <Alert severity="info">
          {t('contests.freeze.frozenNotice', {
            minutes: contest.freezeMinutes,
            time: formatDateTime(contest.unfreezeAt),
          })}
        </Alert>
      )}
      {resolverOpen && canSelectFinalists && contestId && contest && (
        <Suspense fallback={<DialogLoading onClose={() => setResolverOpen(false)} />}>
          <ContestResolverDialog
            key={contestId}
            contest={contest}
            problemDetails={contestProblems}
            onClose={() => setResolverOpen(false)}
          />
        </Suspense>
      )}
      {contest ? <ContestStandingsCountdown contest={contest} /> : null}

      {replayOpen &&
        contest?.canViewProblems &&
        !contest.standingsFrozen &&
        contest.statusCode === ContestStatus.Finished &&
        contestId && (
          <Suspense fallback={<DialogLoading onClose={() => setReplayOpen(false)} />}>
            <ContestReplayDialog
              key={contestId}
              contestId={contestId}
              title={contest.title}
              contestType={contest.type}
              typeInfo={contest.typeInfo}
              problemDetails={contestProblems}
              showPenalties={contestHasPenalties(contest.type, contest.typeInfo)}
              onClose={() => setReplayOpen(false)}
            />
          </Suspense>
        )}

      <div
        ref={presentation.surface}
        tabIndex={-1}
        role="region"
        aria-label={t('contests.tabs.standings')}
        className={presentationStyles.tableSurface}
        data-public-presentation={presentation.active}
        onClick={(event) => {
          if (
            !presentation.active ||
            (event.target instanceof Element &&
              event.target.closest('button,a,input,select,[role=combobox]'))
          )
            return;
          if (presentation.controls) presentation.hideControls();
          else presentation.showControls();
        }}
      >
        <ContestStandingsTable
          contest={contest}
          contestId={contestId}
          contestProblems={contestProblems}
          contestants={contestants}
          total={total}
          isLoading={isLoading}
          showingPreviousResults={showingPreviousResults}
          paginationModel={paginationModel}
          onPaginationModelChange={onPaginationModelChange}
          currentUsername={currentUsername}
          participantTarget={participantTarget}
          participantUsername={participantUsername}
          standingsPage={standingsPage}
          activeFiltersCount={activeFiltersCount}
          canModerate={!presentation.active && canModerate}
          canSelectFinalists={!presentation.active && canSelectFinalists}
          onModerate={openModeration}
          onContestantClick={(contestant) => {
            if (presentation.active || !contest?.canViewProblems || contest.standingsFrozen) return;
            setResultsRequested(true);
            setSelectedContestant(contestant);
          }}
        />

        {presentation.active && presentation.controls && (
          <div className={presentationStyles.exit} data-presentation-toolbar>
            <Button
              variant="contained"
              size="small"
              onClick={presentation.leave}
              startIcon={<IconifyIcon icon="mdi:fullscreen-exit" />}
            >
              {t('contests.freeze.exitPresentation')}
            </Button>
          </div>
        )}
      </div>

      {canModerate && contestId && moderationTarget?.id && (
        <ContestExclusionDialog
          key={moderationTarget.id}
          contestId={contestId}
          contestant={moderationTarget}
          contestantId={moderationTarget.id}
          onClose={() => setModeration(null)}
        />
      )}

      {resultsRequested && contest?.canViewProblems && !contest.standingsFrozen && (
        <Suspense
          fallback={
            selectedContestantId ? (
              <DialogLoading onClose={() => setSelectedContestant(null)} />
            ) : null
          }
        >
          <ContestantResultsDialog
            open={Boolean(selectedContestantId)}
            onClose={() => setSelectedContestant(null)}
            contestId={contestId}
            contestantId={selectedContestantId}
            contestant={selectedContestant}
            showPenalties={contestHasPenalties(contest?.type, contest?.typeInfo)}
          />
        </Suspense>
      )}
    </ContestPageLayout>
  );
};

export default ContestStandingsPage;
