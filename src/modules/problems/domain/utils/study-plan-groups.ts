import type { StudyPlanListItem } from '../entities/problem.entity.ts';

const tracks = {
  start: ['kep-intro', 'programming-basics', 'best-of-kep'],
  algorithms: [
    'algorithms-i',
    'algorithms-ii',
    'algorithms-iii',
    'competitive-programming-math',
    'implementation-bootcamp',
  ],
  practice: [
    'sql-foundations',
    'python-in-practice',
    'django-orm',
    'numpy-arrays',
    'pandas-analysis',
    'web-scraping',
    'linux-shell',
  ],
  contests: ['contest-prep', 'olympiad-prep-i', 'olympiad-prep-ii'],
};

const trackKeys = Object.keys(tracks) as (keyof typeof tracks)[];
export const stockStudyPlans = new Set(Object.values(tracks).flat());
export type StudyPlanGroup = 'all' | 'mine' | keyof typeof tracks;

export function studyPlanGroups(plans: StudyPlanListItem[]) {
  const groups: { key: StudyPlanGroup; items: StudyPlanListItem[] }[] = [
    { key: 'all', items: plans },
    { key: 'mine', items: plans.filter((plan) => plan.isPurchased) },
    ...trackKeys.map((key) => ({
      key,
      items: plans.filter((plan) => plan.code && tracks[key].includes(plan.code)),
    })),
  ];
  return groups.filter(({ items }) => items.length);
}
