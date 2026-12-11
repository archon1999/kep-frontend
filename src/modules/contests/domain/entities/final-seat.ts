export type FinalAttendance = 'unknown' | 'present' | 'absent';
export interface FinalSeat {
  id: number;
  seat: number;
  username: string;
  name: string;
  attendance: FinalAttendance;
  accountUsername?: string | null;
  country?: string | null;
  ratingTitle?: string | null;
  linked?: boolean;
  paired?: boolean;
  status: string;
}
export type FinalAction = 'present' | 'away' | 'unknown' | 'reset' | 'swap' | 'pair' | 'link';
