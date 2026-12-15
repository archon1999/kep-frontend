import type { useProblemDetailPage } from 'modules/problems/application/hooks/useProblemDetailPage';
import { getDifficultyColor } from 'modules/problems/config/difficulty';
import { ProblemDescription } from 'modules/problems/ui/shared/components/problem-detail/ProblemDescription';
import ProblemDescriptionSkeleton from 'modules/problems/ui/shared/components/problem-detail/ProblemDescriptionSkeleton';

type Props = {
  model: Pick<
    ReturnType<typeof useProblemDetailPage>,
    | 'problem'
    | 'selectedLanguage'
    | 'htmlSource'
    | 'showInitialSkeleton'
    | 'activeTab'
    | 'handleTabChange'
    | 'attemptView'
    | 'mutateProblem'
    | 'handleFavoriteToggle'
    | 'handleLikeDislike'
  >;
  isMobileDetail: boolean;
};
export const ProblemDetailDescription = ({ model, isMobileDetail }: Props) => {
  const {
    problem,
    selectedLanguage,
    showInitialSkeleton,
    activeTab,
    handleTabChange,
    attemptView,
    handleFavoriteToggle,
    handleLikeDislike,
  } = model;
  const selectedDifficultyColor = getDifficultyColor(problem?.difficulty);
  return problem && !showInitialSkeleton ? (
    <ProblemDescription
      problem={problem}
      htmlSource={model.htmlSource}
      selectedDifficultyColor={selectedDifficultyColor}
      activeTab={activeTab === 'code' ? 'description' : activeTab}
      onTabChange={handleTabChange}
      hideTabs={isMobileDetail}
      attemptView={attemptView}
      onUnlock={async () => {
        await model.mutateProblem();
      }}
      onFavoriteToggle={handleFavoriteToggle}
      onLike={() => handleLikeDislike('like')}
      onDislike={() => handleLikeDislike('dislike')}
      selectedLanguage={selectedLanguage}
    />
  ) : (
    <ProblemDescriptionSkeleton />
  );
};
