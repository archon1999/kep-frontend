import { QuestionType } from 'modules/testing/domain/enums/question-type.enum';

export const questionTypeKeys: Record<number, string> = {
  [QuestionType.SingleChoice]: 'singleChoice',
  [QuestionType.MultipleChoice]: 'multipleChoice',
  [QuestionType.TextInput]: 'textInput',
  [QuestionType.Conformity]: 'conformity',
  [QuestionType.Ordering]: 'ordering',
  [QuestionType.Classification]: 'classification',
  [QuestionType.CodeInput]: 'codeInput',
  [QuestionType.Problem]: 'problem',
  [QuestionType.ChessPuzzle]: 'chessPuzzle',
} satisfies Record<QuestionType, string>;
