import { HttpProblemsRepository } from './repository/http.problems.repository.ts';

export { practiceRepository } from './repository/practice.repository.impl';

export const problemsRepository = new HttpProblemsRepository();
