import { useTranslation } from 'react-i18next';
import { FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import { TestPassQuestion } from 'modules/testing/domain/entities/test-pass.types';
import QuestionHeader from 'modules/testing/ui/shared/components/QuestionHeader';

interface SingleChoiceQuestionProps {
  question: TestPassQuestion;
  showHint?: boolean;
  selectedOption: number;
  onChange: (index: number) => void;
}

const SingleChoiceQuestion = ({
  showHint = true,
  question,
  selectedOption,
  onChange,
}: SingleChoiceQuestionProps) => {
  const { t } = useTranslation();

  return (
    <Stack direction="column" spacing={3}>
      <QuestionHeader question={question} />
      <Stack spacing={1.5}>
        {showHint && (
          <Typography variant="body2" color="text.secondary">
            {t('tests.singleChoiceHint')}
          </Typography>
        )}
        <RadioGroup
          aria-labelledby={`test-question-${question.number}`}
          value={selectedOption}
          onChange={(_, value) => onChange(Number(value))}
          sx={{ gap: 1.25 }}
        >
          {question.options?.map((option, index) => {
            const isSelected = selectedOption === index;

            return (
              <FormControlLabel
                key={option.id ?? index}
                value={index}
                control={
                  <Radio size="small" sx={{ '& + .MuiFormControlLabel-label': { mt: 0 } }} />
                }
                label={option.option ?? option.optionSecondary ?? ''}
                sx={{
                  m: 0,
                  py: 1.25,
                  pr: 2,
                  pl: 1,
                  minHeight: 56,
                  border: '1px solid',
                  borderColor: isSelected ? 'primary.main' : 'divider',
                  bgcolor: isSelected ? 'action.selected' : 'transparent',
                  borderRadius: 0,
                  transition: (theme) =>
                    theme.transitions.create(['border-color', 'background-color']),
                  '&:hover': { borderColor: isSelected ? 'primary.main' : 'text.secondary' },
                  '&:focus-within': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: 2,
                  },
                  '& .MuiFormControlLabel-label': {
                    mt: 0,
                    fontSize: '1rem',
                    lineHeight: 1.6,
                    overflowWrap: 'anywhere',
                  },
                }}
              />
            );
          })}
        </RadioGroup>
      </Stack>
    </Stack>
  );
};

export default SingleChoiceQuestion;
