import { Box, Typography } from '@mui/material';
import { TestPassQuestion } from 'modules/testing/domain/entities/test-pass.types';
import MathJaxView from 'shared/components/base/MathJaxView.tsx';

interface QuestionHeaderProps {
  question: Pick<TestPassQuestion, 'number' | 'body' | 'audio'> & { text?: string };
}

const QuestionHeader = ({ question }: QuestionHeaderProps) => (
  <Box
    id={`test-question-${question.number}`}
    sx={{
      minWidth: 0,
      overflowWrap: 'anywhere',
      '& p:first-of-type': { mt: 0 },
      '& p:last-of-type': { mb: 0 },
      '& img': { maxWidth: '100%', height: 'auto' },
      '& pre': { overflowX: 'auto' },
      '& table': { maxWidth: '100%' },
    }}
  >
    {question.audio && (
      <Box
        component="audio"
        key={question.audio}
        controls
        preload="metadata"
        src={question.audio}
        sx={{ display: 'block', width: '100%', maxWidth: 480, mb: 2 }}
      />
    )}
    {question.body ? (
      <MathJaxView
        rawHtml={question.body}
        sx={{
          fontSize: 'var(--test-prompt-size, 1rem)',
          fontWeight: 'var(--test-prompt-weight, inherit)',
          lineHeight: 1.55,
          '& :is(pre, code, table)': { fontSize: '1rem', fontWeight: 400 },
          '& p + img': { mt: 2 },
        }}
      />
    ) : (
      <Typography variant="h6" fontWeight={500} lineHeight={1.6}>
        {question.text}
      </Typography>
    )}
  </Box>
);

export default QuestionHeader;
