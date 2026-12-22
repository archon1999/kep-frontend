import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, CircularProgress, Stack, Typography } from '@mui/material';
import { useFinalWinnersPage } from 'modules/contests/application/finalAwards';
import type { AwardEntry } from 'modules/contests/domain/entities/final-awards';
import ContestPageHeader from 'modules/contests/ui/shared/components/ContestPageHeader';
import ContestPageLayout from 'modules/contests/ui/shared/components/ContestPageLayout';
import { RevoEditorials } from 'modules/contests/ui/shared/components/competition-events/RevoEditorials';
import { RevoNominations } from 'modules/contests/ui/shared/components/competition-events/RevoNominations';
import Page403 from 'modules/errors/ui/pages/Page403/Page403';
import AwardEditor from './AwardEditor';
import Nominations from './Nominations';
import PrizePlaces from './PrizePlaces';

export default function FinalWinnersPage() {
  const { t } = useTranslation();
  const { contest, awards } = useFinalWinnersPage();
  const [editing, setEditing] = useState<{ item: AwardEntry; title: string } | null>(null);
  if (awards.error?.status === 403) return <Page403 />;
  const data = awards.data;
  const edit = (item: AwardEntry, title: string) => setEditing({ item, title });
  return (
    <ContestPageLayout
      error={awards.error || contest.error}
      header={
        <ContestPageHeader
          title={contest.data?.title ?? 'REVO CUP 2026'}
          contest={contest.data}
          contestId={507}
          isLoading={contest.isLoading}
        />
      }
    >
      {!data ? (
        <CircularProgress size={26} />
      ) : (
        <>
          <Stack spacing={1}>
            <Typography component="h1" variant="h3">
              {t('contests.awards.title')}
            </Typography>
            {data.canEdit && !data.public && (
              <Alert icon={false} severity="info">
                {t('contests.awards.preview')}
              </Alert>
            )}
          </Stack>
          <PrizePlaces places={data.places} edit={edit} />
          {data.public ? (
            <>
              <Stack component="section" spacing={2}>
                <Typography component="h2" variant="h4">
                  {t('competitionEvents.events.revo2026.sections.nominations')}
                </Typography>
                <RevoNominations entries={data.nominations} />
              </Stack>
              <Stack component="section" spacing={2}>
                <Typography variant="h4" component="h2">
                  {t('competitionEvents.events.revo2026.sections.editorials')}
                </Typography>
                <RevoEditorials />
              </Stack>
            </>
          ) : (
            <Nominations entries={data.nominations} edit={edit} />
          )}
          {data.canEdit && editing && (
            <AwardEditor
              key={editing.item.key}
              {...editing}
              people={data.candidates ?? []}
              close={() => setEditing(null)}
              refresh={awards.mutate}
            />
          )}
        </>
      )}
    </ContestPageLayout>
  );
}
