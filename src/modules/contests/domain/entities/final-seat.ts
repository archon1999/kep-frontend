export type FinalAttendance = 'unknown' | 'present' | 'absent';
export interface FinalSeat {
  id: number;
  seat: number | null;
  username: string;
  name: string;
  attendance: FinalAttendance;
  accountUsername?: string | null;
  country?: string | null;
  ratingTitle?: string | null;
  linked?: boolean;
  status: string;
}
export type FinalAction = 'present' | 'away' | 'unknown' | 'reset' | 'swap' | 'number' | 'link';
