import { useTestPassPage } from 'modules/testing/application/hooks/useTestPassPage';
import { QuestionType } from 'modules/testing/domain';
import ClassificationQuestion from 'modules/testing/ui/pages/TestPassPage/components/ClassificationQuestion.tsx';
import CodeInputQuestion from 'modules/testing/ui/pages/TestPassPage/components/CodeInputQuestion.tsx';
import MultipleChoiceQuestion from 'modules/testing/ui/pages/TestPassPage/components/MultipleChoiceQuestion.tsx';
import OrderingQuestion from 'modules/testing/ui/pages/TestPassPage/components/OrderingQuestion.tsx';
import SingleChoiceQuestion from 'modules/testing/ui/pages/TestPassPage/components/SingleChoiceQuestion.tsx';
import TextInputQuestion from 'modules/testing/ui/pages/TestPassPage/components/TextInputQuestion.tsx';
import TestMatchingRows from './TestMatchingRows';

type Props = Pick<
  ReturnType<typeof useTestPassPage>,
  'currentQuestion' | 'ensureState' | 'updateState'
>;
export const TestPassQuestionContent = ({ currentQuestion, ensureState, updateState }: Props) => {
  if (!currentQuestion) {
    return null;
  }

  const state = ensureState(currentQuestion);

  switch (currentQuestion.type) {
    case QuestionType.SingleChoice: {
      const selected = state.type === QuestionType.SingleChoice ? state.selectedOption : -1;
      return (
        <SingleChoiceQuestion
          showHint={false}
          question={currentQuestion}
          selectedOption={selected}
          onChange={(value) =>
            updateState(currentQuestion, () => ({
              type: QuestionType.SingleChoice,
              selectedOption: value,
            }))
          }
        />
      );
    }
    case QuestionType.MultipleChoice: {
      const selectedOptions =
        state.type === QuestionType.MultipleChoice ? state.selectedOptions : [];
      return (
        <MultipleChoiceQuestion
          showHint={false}
          question={currentQuestion}
          selectedOptions={selectedOptions}
          onToggle={(index) =>
            updateState(currentQuestion, () => {
              const next = new Set(selectedOptions);
              if (next.has(index)) {
                next.delete(index);
              } else {
                next.add(index);
              }
              const ordered = Array.from(next).sort((a, b) => a - b);
              return { type: QuestionType.MultipleChoice, selectedOptions: ordered };
            })
          }
        />
      );
    }
    case QuestionType.TextInput: {
      const value = state.type === QuestionType.TextInput ? state.value : '';
      return (
        <TextInputQuestion
          question={currentQuestion}
          value={value}
          onChange={(input) =>
            updateState(currentQuestion, () => ({
              type: QuestionType.TextInput,
              value: input,
            }))
          }
        />
      );
    }
    case QuestionType.CodeInput: {
      const value = state.type === QuestionType.CodeInput ? state.value : '';
      return (
        <CodeInputQuestion
          question={currentQuestion}
          value={value}
          onChange={(input) =>
            updateState(currentQuestion, () => ({
              type: QuestionType.CodeInput,
              value: input,
            }))
          }
        />
      );
    }
    case QuestionType.Conformity: {
      const groupOne = state.type === QuestionType.Conformity ? state.groupOne : [];
      const groupTwo = state.type === QuestionType.Conformity ? state.groupTwo : [];
      return (
        <TestMatchingRows
          key={currentQuestion.number}
          question={currentQuestion}
          groupOne={groupOne}
          groupTwo={groupTwo}
          onChange={(next) =>
            updateState(currentQuestion, () => ({
              type: QuestionType.Conformity,
              groupOne,
              groupTwo: next,
            }))
          }
        />
      );
    }
    case QuestionType.Ordering: {
      const ordering = state.type === QuestionType.Ordering ? state.ordering : [];
      return (
        <OrderingQuestion
          showHint={false}
          question={currentQuestion}
          ordering={ordering}
          onChange={(items) =>
            updateState(currentQuestion, () => ({
              type: QuestionType.Ordering,
              ordering: items,
            }))
          }
        />
      );
    }
    case QuestionType.Classification: {
      const groups = state.type === QuestionType.Classification ? state.groups : [];
      return (
        <ClassificationQuestion
          showHint={false}
          question={currentQuestion}
          groups={groups}
          onChange={(nextGroups) =>
            updateState(currentQuestion, () => ({
              type: QuestionType.Classification,
              groups: nextGroups,
            }))
          }
        />
      );
    }
    default:
      return null;
  }
};
