
export type PlayerStatus = 'disponible' | 'lesionado' | 'baja' | 'bloqueado';
export type AttendanceStatus = 'presente' | 'ausente' | 'rehabilitacion' | 'none';

export interface Player {
  id: string;
  lastName: string;
  firstName: string;
  status: PlayerStatus;
}

export interface AttendanceEntry {
  playerId: string;
  status: AttendanceStatus;
}

export interface TrainingSession {
  id: string;
  date: string; // ISO string
  label: string;
  attendance: AttendanceEntry[];
}
