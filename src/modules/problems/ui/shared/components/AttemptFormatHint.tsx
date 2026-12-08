import { useTranslation } from 'react-i18next';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { useProblemDetail } from 'modules/problems/application/queries';
import { publicFormatExample } from 'modules/problems/domain/utils/practice-guidance';

export default function AttemptFormatHint({ problemId }: { problemId: number }) {
  const { t } = useTranslation();
  const { data } = useProblemDetail(problemId);
  const example = publicFormatExample(problemId, data);
  if (!example) return null;

  return (
    <Alert severity="info" sx={{ '& .MuiAlert-message': { minWidth: 0 } }}>
      <Typography variant="subtitle2">
        {t('problems.attempts.modal.outputFormatExample')}
      </Typography>
      <Typography variant="body2">
        {t(
          example.numeric
            ? 'problems.attempts.modal.onlyNumber'
            : 'problems.attempts.modal.onlyOutput',
        )}
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={2} mt={1}>
        {[false, true].map((correct) => (
          <Box key={String(correct)} sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
              {t(
                correct
                  ? 'problems.attempts.modal.correctFormat'
                  : 'problems.attempts.modal.incorrectFormat',
              )}
            </Typography>
            <Box
              component="code"
              sx={{
                display: 'block',
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
                color: correct ? 'success.main' : 'error.main',
              }}
            >
              {correct
                ? example.output
                : t('problems.attempts.modal.labeledOutput', { value: example.output })}
            </Box>
          </Box>
        ))}
      </Stack>
    </Alert>
  );
}
