// The server and router share the URL pattern. Student names stay out of the app bundle.
export const individualAliasPattern = '^/[a-z0-9][a-z0-9-]*-individual/?$';
const aliasRoute = new RegExp(individualAliasPattern);
export const getIndividualAlias = (path: string) =>
  aliasRoute.test(path) ? path.slice(1).replace(/\/$/, '') : '';

export const trainingTestsUrl = (key: string) =>
  (getIndividualAlias('/' + key) ? '/' + key : '/individual/' + encodeURIComponent(key)) +
  '?tab=tests';

export const resources = {
  Home: '/',
  Individual: '/individual/:token',
  Playground: '/playground',
  Giveaway: '/giveaways/:id',
  Updates: '/updates',
  NotFound: '/404',
  Forbidden: '/403',

  Judge: '/judge',
  JudgeItem: '/judge/:id',
  Admin: '/admin',
  AdminCatalog: '/admin/catalog',
  AdminIntegrity: '/admin/contest-integrity',
  AdminManage: '/admin/manage',
  AdminResource: '/admin/:resourceSlug',
  AdminResourceCreate: '/admin/:resourceSlug/new',
  AdminResourceEdit: '/admin/:resourceSlug/:id',
  AdminAdvanced: '/admin/advanced',
  AdminOrders: '/admin/orders',
  AdminImportOrder: '/admin/import-order',
  AdminProblems: '/admin/problems',
  AdminProblemCreate: '/admin/problems/new',
  AdminProblemEdit: '/admin/problems/:id',
  AdminProblemAttempts: '/admin/attempts',
  AdminProblemAttemptCreate: '/admin/attempts/new',
  AdminProblemAttemptEdit: '/admin/attempts/:id',
  AdminProblemChapters: '/admin/chapters',
  AdminProblemChapterCreate: '/admin/chapters/new',
  AdminProblemChapterEdit: '/admin/chapters/:id',
  AdminProblemTags: '/admin/tags',
  AdminProblemTagCreate: '/admin/tags/new',
  AdminProblemTagEdit: '/admin/tags/:id',
  AdminContests: '/admin/contests',
  AdminContestCreate: '/admin/contests/new',
  AdminContestEdit: '/admin/contests/:id',
  AdminContestQuestions: '/admin/contest-questions',
  AdminContestQuestionCreate: '/admin/contest-questions/new',
  AdminContestQuestionEdit: '/admin/contest-questions/:id',
  AdminContestTypes: '/admin/contest-types',
  AdminContestTypeCreate: '/admin/contest-types/new',
  AdminContestTypeEdit: '/admin/contest-types/:id',
  AdminContestFilters: '/admin/contest-filters',
  AdminContestFilterCreate: '/admin/contest-filters/new',
  AdminContestFilterEdit: '/admin/contest-filters/:id',
  AdminUsers: '/admin/users',
  AdminUserCreate: '/admin/users/new',
  AdminUserEdit: '/admin/users/:id',
  AdminTeams: '/admin/teams',
  AdminTeamCreate: '/admin/teams/new',
  AdminTeamEdit: '/admin/teams/:id',

  Problems: '/problems',
  StudyPlans: '/problems/study-plans',
  Games: '/games',
  KeppyWorld: '/games/world',
  Game: '/games/:gameId',
  KepperGame: '/games/kepper',
  Problem: '/problems/:id',
  ProblemsRating: '/problems/rating',
  ProblemsRatingHistory: '/problems/rating/history',
  Attempt: '/problems/attempts/:id',
  StudyPlan: '/problems/study-plan/:id',

  Attempts: '/problems/attempts',
  AttemptsByUser: '/problems/attempts?username=:username',
  ProblemsUserStatistics: '/problems/user-statistics',

  Contests: '/contests',
  KepJuniorAlgorithmics2024: '/kep-junior-algorithmics-2024',
  RevoCup2025: '/revo-cup-2025',
  RevoCup2026: '/revo-cup-2026',
  RevoFinalCheckIn: '/revo-cup-2026-auth',
  RevoFinalAdmin: '/contests/507/admin',
  RevoFinalWinners: '/contests/507/winners',
  ContestsRating: '/contests/rating',
  Contest: '/contests/:id',
  ContestStandings: '/contests/:id/standings',
  ContestFinalists: '/contests/:id/finalists',
  ContestStandingsParticipant: '/contests/:id/standings/participant/:username',
  ContestProblems: '/contests/:id/problems',
  ContestAttempts: '/contests/:id/attempts',
  ContestStatistics: '/contests/:id/statistics',
  ContestRegistrants: '/contests/:id/registrants',
  ContestRatingChanges: '/contests/:id/rating-changes',
  ContestQuestions: '/contests/:id/questions',
  ContestProblem: '/contests/:id/problem/:symbol',
  ContestsUserStatistics: '/contests/user-statistics',

  Challenges: '/challenges',
  ChallengesRating: '/challenges/rating',
  Challenge: '/challenges/:id',
  ChallengesUserStatistics: '/challenges/user-statistics',

  Duels: '/duels',
  DuelsRating: '/duels/rating',
  Duel: '/duels/:id',

  Arena: '/arena',
  ArenaTournament: '/arena/:id',

  Tournaments: '/tournaments',
  Tournament: '/tournaments/:id',

  Hackathons: '/hackathons',
  Hackathon: '/hackathons/:id',
  HackathonProjects: '/hackathons/:id/projects',
  HackathonProject: '/hackathons/:id/projects/:symbol',
  HackathonAttempts: '/hackathons/:id/attempts',
  HackathonRegistrants: '/hackathons/:id/registrants',
  HackathonStandings: '/hackathons/:id/standings',

  Tests: '/tests',
  Test: '/tests/:id',
  TestPass: '/tests/test-pass/:id',
  TestReview: '/tests/test-pass/:id/review',

  Projects: '/projects',
  Labs: '/labs',
  LabsProject: '/labs/:project',
  LabsTask: '/labs/:project/:task',
  LabsRun: '/labs/:project/:task/runs/:run',
  ProjectsRating: '/projects/rating',
  Project: '/projects/:slug',

  Courses: '/courses',
  Course: '/courses/:id',
  CourseFirstLesson: '/courses/:id/lesson/1',

  Blog: '/blog',
  Lugavar: '/lugavar',
  BlogCreate: '/blog/new',
  BlogEdit: '/blog/:id/edit',
  BlogPost: '/blog/:id',

  Users: '/users',
  UserProfile: '/users/:username',
  UserYearRecap: '/users/:username/recap/2026',
  UserProfileFollowers: '/users/:username/followers',
  UserProfileRatings: '/users/:username#ratings',
  UserProfileActivityHistory: '/users/:username#activity-history',
  UserProfilePurchases: '/users/:username#purchases',
  UserProfileBlog: '/users/:username#blog',
  UserProfileAchievements: '/users/:username#achievements',

  Calendar: '/calendar',
  Shop: '/shop',
  Kepcoin: '/kepcoin',
  KepcoinEarn: '/kepcoin/earn',
  KepCover: '/kep-cover',

  Login: '/login',
  Settings: '/settings',
  SettingsChangePassword: '/settings/change-password',
  SettingsInformation: '/settings/information',
  SettingsSocial: '/settings/social',
  SettingsSkills: '/settings/skills',
  SettingsCareer: '/settings/career',
  SettingsTeams: '/settings/teams',
  SettingsNotifications: '/settings/notifications',
  SettingsSystem: '/settings/system',
  TeamJoin: '/teams/:id/join',
} as const;

// Specialist editors keep their own routes under the superuser-only workspace.
const advancedSections = [
  ['AdminProblems', 'AdminProblem', 'problems'],
  ['AdminProblemAttempts', 'AdminProblemAttempt', 'problems/attempts'],
  ['AdminProblemChapters', 'AdminProblemChapter', 'problems/chapters'],
  ['AdminProblemTags', 'AdminProblemTag', 'problems/tags'],
  ['AdminContests', 'AdminContest', 'contests'],
  ['AdminContestQuestions', 'AdminContestQuestion', 'contests/questions'],
  ['AdminContestTypes', 'AdminContestType', 'contests/types'],
  ['AdminContestFilters', 'AdminContestFilter', 'contests/filters'],
  ['AdminUsers', 'AdminUser', 'users'],
  ['AdminTeams', 'AdminTeam', 'users/teams'],
];
export const advancedAdminResources = {
  ...resources,
  ...Object.fromEntries(
    advancedSections.flatMap(([list, record, path]) => [
      [list, `${resources.AdminAdvanced}/${path}`],
      [record + 'Create', `${resources.AdminAdvanced}/${path}/new`],
      [record + 'Edit', `${resources.AdminAdvanced}/${path}/:id`],
    ]),
  ),
} as { [Key in keyof typeof resources]: string };

export type Resource = keyof typeof resources;
export type ResourceValue = (typeof resources)[Resource];

export function getResourceById(resource: string, id: number | string) {
  return resource.replace(':id', id.toString());
}

export function getStudyPlanProblemPath(planId: number, problemId: number) {
  return `${getResourceById(resources.Problem, problemId)}?study-plan=${planId}`;
}

export function getResourceByUsername(resource: string, username: string) {
  return resource.replace(':username', username);
}

export function getResourceByParams(resource: string, params: Record<string, string | number>) {
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(`:${key}`, value.toString()),
    resource,
  );
}
