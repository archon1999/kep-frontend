import { useTranslation } from 'react-i18next';
import { Challenge } from 'modules/challenges/domain';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';

interface BotProgressProps {
  challenge: Challenge;
  showName?: boolean;
}

const BotProgress = ({ challenge, showName = false }: BotProgressProps) => {
  const { t } = useTranslation();
  const opponent = [challenge.playerFirst, challenge.playerSecond].find((player) => player.isBot);
  if (!opponent || challenge.finished) return null;

  const answered = opponent.results.filter((result) => result === 0 || result === 1).length;
  return (
    <span role="status" aria-label={`${opponent.username} · ${t('challenges.questions')}`}>
      {' · '}
      {showName && (
        <>
          <UserPopover username={opponent.username} avatar={opponent.avatar} />
          {' · '}
        </>
      )}
      {answered}/{challenge.questionsCount}
    </span>
  );
};

export default BotProgress;
