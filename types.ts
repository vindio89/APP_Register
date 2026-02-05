
export type AttendanceStatus = 'present' | 'absent' | 'rehab';
export type PlayerStatus = 'active' | 'injured' | 'inactive';

export interface Player {
  id: string;
  lastName: string;
  firstName: string;
  status: PlayerStatus;
}

export interface AttendanceRecord {
  playerId: string;
  status: AttendanceStatus;
}

export interface Session {
  id: string;
  date: string;
  title: string;
  records: AttendanceRecord[];
}

export type View = 'dashboard' | 'new-session' | 'history' | 'players' | 'admin' | 'stats';
