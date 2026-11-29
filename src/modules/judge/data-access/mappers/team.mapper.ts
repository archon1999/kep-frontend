import type { Team } from '../../domain';

export interface TeamDto {
  id: number;
  name: string;
  allow_ai: boolean;
}
export const mapTeam = (team: TeamDto): Team => ({
  id: team.id,
  name: team.name,
  allowAi: team.allow_ai,
});
