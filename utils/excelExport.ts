
import * as XLSX from 'xlsx';
import { Session, Player, AttendanceStatus } from '../types';

const getStatusLabel = (status: AttendanceStatus): string => {
  switch (status) {
    case 'present': return 'Presente';
    case 'absent': return 'Ausente';
    case 'rehab': return 'Readaptación';
    default: return 'N/A';
  }
};

export const exportSessionToExcel = (session: Session, players: Player[]) => {
  const data = session.records.map(record => {
    const player = players.find(p => p.id === record.playerId);
    return {
      'Fecha': new Date(session.date).toLocaleDateString(),
      'Sesión': session.title,
      'Apellidos': player?.lastName || 'N/A',
      'Nombre': player?.firstName || 'N/A',
      'Asistencia': getStatusLabel(record.status)
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Asistencia");
  
  const fileName = `Asistencia_${session.title.replace(/\s+/g, '_')}_${session.date.split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};

export const exportAllSessionsToExcel = (sessions: Session[], players: Player[]) => {
  const allData: any[] = [];
  
  sessions.forEach(session => {
    session.records.forEach(record => {
      const player = players.find(p => p.id === record.playerId);
      allData.push({
        'Fecha': new Date(session.date).toLocaleDateString(),
        'Sesión': session.title,
        'Apellidos': player?.lastName || 'N/A',
        'Nombre': player?.firstName || 'N/A',
        'Asistencia': getStatusLabel(record.status)
      });
    });
  });

  const ws = XLSX.utils.json_to_sheet(allData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Historial Completo");
  
  XLSX.writeFile(wb, "Historial_Asistencia_Rugby.xlsx");
};
