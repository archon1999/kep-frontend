export interface AwardPerson {
  id: number;
  name: string;
  username: string;
  rank: number;
  solved: number;
  penalty: number;
}

export interface AwardEntry {
  key: string;
  winner: AwardPerson | null;
  choices?: number[];
  selection?: number | null;
}

export interface PrizePlace extends AwardEntry {
  place: number;
  rank: number;
  prize: number;
  disputed: boolean;
}

export interface FinalNomination extends AwardEntry {
  state: 'selected' | 'automatic' | 'review' | 'empty';
}

export interface FinalResults {
  public: boolean;
  canEdit: boolean;
  places: PrizePlace[];
  nominations: FinalNomination[];
  candidates?: AwardPerson[];
}
