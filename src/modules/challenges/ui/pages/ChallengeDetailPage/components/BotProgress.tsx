import { useTranslation } from 'react-i18next';
import { Challenge } from 'modules/challenges/domain';

const BotProgress = ({ challenge }: { challenge: Challenge }) => {
  const { t } = useTranslation();
  const bot = [challenge.playerFirst, challenge.playerSecond].find((player) => player.isBot);
  if (!bot || challenge.finished) return null;

  return (
    <span role="status">
      {' · '}
      {t('challenges.botProgress', {
        answered: bot.results.filter((result) => result === 0 || result === 1).length,
        total: challenge.questionsCount,
      })}
    </span>
  );
};

export default BotProgress;
