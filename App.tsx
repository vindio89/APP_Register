
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Player, TrainingSession, AttendanceStatus, PlayerStatus, AttendanceEntry } from './types';

declare const XLSX: any;
declare const Chart: any;
declare const html2canvas: any;
declare const jspdf: any;

declare global {
  interface Window {
    myChart: any;
    playerDetailChart: any;
  }
}

const STORAGE_KEY_PLAYERS = 'rugby_manager_players_v3';
const STORAGE_KEY_SESSIONS = 'rugby_manager_sessions_v3';
const STORAGE_KEY_DELETED = 'rugby_manager_deleted_v3';

const INITIAL_PLAYERS: Player[] = [
  { id: "1", lastName: "Aguilar Dávila", firstName: "Álvaro Octavio", status: 'disponible' },
  { id: "2", lastName: "Aguilar Galeano", firstName: "Lucas Emmanuel", status: 'disponible' },
  { id: "3", lastName: "Alonso Santín", firstName: "David", status: 'disponible' },
  { id: "4", lastName: "Arnesen", firstName: "Ignacio Ariel", status: 'disponible' },
  { id: "5", lastName: "Arroyo Osorio", firstName: "Santiago", status: 'disponible' },
  { id: "6", lastName: "Arroyo Peñas", firstName: "Gustavo", status: 'disponible' },
  { id: "7", lastName: "Avaca", firstName: "Emmanuel", status: 'disponible' },
  { id: "8", lastName: "Baquerizo Barroso", firstName: "Juan", status: 'disponible' },
  { id: "9", lastName: "Bellas Ramírez", firstName: "Guillermo", status: 'disponible' },
  { id: "10", lastName: "Cabeza Barroso", firstName: "Gonzalo Santiago", status: 'disponible' },
  { id: "11", lastName: "Calandra Vera", firstName: "Juan Francisco", status: 'disponible' },
  { id: "12", lastName: "Calvo Gracia", firstName: "Diego", status: 'disponible' },
  { id: "13", lastName: "Caneda Domínguez", firstName: "Pablo", status: 'disponible' },
  { id: "14", lastName: "Cardenal López-Santos", firstName: "Arturo", status: 'disponible' },
  { id: "15", lastName: "Cardenal López-Santos", firstName: "Juan", status: 'disponible' },
  { id: "16", lastName: "Castillo Gutiérrez", firstName: "Diego", status: 'disponible' },
  { id: "17", lastName: "Cezón Echarri", firstName: "Nicolás", status: 'disponible' },
  { id: "18", lastName: "Clemente Arnaiz", firstName: "Borja", status: 'disponible' },
  { id: "19", lastName: "Colina Salas", firstName: "Daniel Alejandro", status: 'disponible' },
  { id: "20", lastName: "Coll Serrano", firstName: "Hector", status: 'disponible' },
  { id: "21", lastName: "Coronado", firstName: "Santiago Daniel", status: 'disponible' },
  { id: "22", lastName: "Coscolla Cabrera", firstName: "Alejandro", status: 'disponible' },
  { id: "23", lastName: "Crespo Mezquiriz", firstName: "Santiago", status: 'disponible' },
  { id: "24", lastName: "De Marichalar González-Lahore", firstName: "Joaquín", status: 'disponible' },
  { id: "25", lastName: "Drake Pérez De Ayala", firstName: "Carlos", status: 'disponible' },
  { id: "26", lastName: "Fábrega Schiozzi", firstName: "Fernando", status: 'disponible' },
  { id: "27", lastName: "Fernández Álvarez", firstName: "Marcelo", status: 'disponible' },
  { id: "28", lastName: "Fernández Caballero", firstName: "Álvaro", status: 'disponible' },
  { id: "29", lastName: "Fernandez Rodríguez", firstName: "Pablo", status: 'disponible' },
  { id: "30", lastName: "Fernández Zalba", firstName: "Javier", status: 'disponible' },
  { id: "31", lastName: "Flores González", firstName: "Fernando", status: 'disponible' },
  { id: "32", lastName: "Garrido Arenas", firstName: "Lucas Rafael", status: 'disponible' },
  { id: "33", lastName: "Garrote Cereza", firstName: "Ignacio", status: 'disponible' },
  { id: "34", lastName: "Gayoso Recalde", firstName: "Héctor Sebastián", status: 'disponible' },
  { id: "35", lastName: "Gimeno Barrio", firstName: "Fernando", status: 'disponible' },
  { id: "36", lastName: "Gomez Lopez", firstName: "Lucas", status: 'disponible' },
  { id: "37", lastName: "Gómez Pérez", firstName: "Juan Manuel", status: 'disponible' },
  { id: "38", lastName: "Gómez Rodríguez", firstName: "Juan", status: 'disponible' },
  { id: "39", lastName: "Gómez Taraud", firstName: "Tomé", status: 'disponible' },
  { id: "40", lastName: "Guandique Montoya", firstName: "Jorge", status: 'disponible' },
  { id: "41", lastName: "Hernández Morales", firstName: "Pablo", status: 'disponible' },
  { id: "42", lastName: "Heyko", firstName: "Danylo", status: 'disponible' },
  { id: "43", lastName: "Hortalá Tolmos", firstName: "Gonzalo", status: 'disponible' },
  { id: "44", lastName: "Hortala Tolmos", firstName: "Diego", status: 'disponible' },
  { id: "45", lastName: "Jonqueres D'oriola Bancon", firstName: "Antoine Pierre", status: 'disponible' },
  { id: "46", lastName: "Larraz Sánchez", firstName: "Aitor", status: 'disponible' },
  { id: "47", lastName: "Lay Gayo", firstName: "Lee David", status: 'disponible' },
  { id: "48", lastName: "Llorente López", firstName: "Daniel", status: 'disponible' },
  { id: "49", lastName: "Martí Valverde", firstName: "Miguel", status: 'disponible' },
  { id: "50", lastName: "Martín Mola", firstName: "Pablo", status: 'disponible' },
  { id: "51", lastName: "Martínez Granda", firstName: "Lucas", status: 'disponible' },
  { id: "52", lastName: "Mathioux Abad", firstName: "Luis", status: 'disponible' },
  { id: "53", lastName: "Mendoza Zuccolillo", firstName: "Diego Jesús María", status: 'disponible' },
  { id: "54", lastName: "Monreal Arizón", firstName: "Andrés", status: 'disponible' },
  { id: "55", lastName: "Monti", firstName: "Enrique", status: 'disponible' },
  { id: "56", lastName: "Moral Sorkin", firstName: "Federico Ezequiel", status: 'disponible' },
  { id: "57", lastName: "Narvaez Lasarte", firstName: "Daniel", status: 'disponible' },
  { id: "58", lastName: "Nespral Lombas", firstName: "Óscar", status: 'disponible' },
  { id: "59", lastName: "Noval López", firstName: "Santiago", status: 'disponible' },
  { id: "60", lastName: "Ortiz González", firstName: "Álvaro", status: 'disponible' },
  { id: "61", lastName: "Paricio Damian", firstName: "Pedro", status: 'disponible' },
  { id: "62", lastName: "Pérez De Villegas Molina", firstName: "Jaime", status: 'disponible' },
  { id: "63", lastName: "Pérez Íñigo Tapia", firstName: "Eduardo", status: 'disponible' },
  { id: "64", lastName: "Pérez Pérez-Bedmar", firstName: "Salvador", status: 'disponible' },
  { id: "65", lastName: "Piñeiro Rodríguez", firstName: "Alfonso", status: 'disponible' },
  { id: "66", lastName: "Porras De Sola", firstName: "Santiago", status: 'disponible' },
  { id: "67", lastName: "Potrero Pulido", firstName: "Sergio", status: 'disponible' },
  { id: "68", lastName: "Power", firstName: "Dominic Thomas", status: 'disponible' },
  { id: "69", lastName: "Rábago Valenzuela", firstName: "Eduardo", status: 'disponible' },
  { id: "70", lastName: "Rivera Marín", firstName: "Santiago", status: 'disponible' },
  { id: "71", lastName: "Rodríguez Antón", firstName: "Guzmán", status: 'disponible' },
  { id: "72", lastName: "Rodríguez Llorente", firstName: "Nicolás", status: 'disponible' },
  { id: "73", lastName: "Rodríguez Llorente", firstName: "Lucas", status: 'disponible' },
  { id: "74", lastName: "Rodríguez Pico", firstName: "Fernando", status: 'disponible' },
  { id: "75", lastName: "Sainz Turpin", firstName: "Juan Bautista", status: 'disponible' },
  { id: "76", lastName: "Sanchez Rincon", firstName: "Pablo", status: 'disponible' },
  { id: "77", lastName: "Serres Fernández", firstName: "Jaime", status: 'disponible' },
  { id: "78", lastName: "Simonneau Robledo", firstName: "Gustavo", status: 'disponible' },
  { id: "79", lastName: "Soler Gómez", firstName: "Guillermo", status: 'disponible' },
  { id: "80", lastName: "Tre González", firstName: "Daniel", status: 'disponible' },
  { id: "81", lastName: "Tringolo Alonso", firstName: "Mateo Sebastián", status: 'disponible' },
  { id: "82", lastName: "Valenzuela Fernández De Mesa", firstName: "Santiago María", status: 'disponible' },
  { id: "83", lastName: "Valiente Del Prado", firstName: "Diego", status: 'disponible' },
  { id: "84", lastName: "Vargas-Zuñiga De La Barreda", firstName: "Rafael", status: 'disponible' },
  { id: "85", lastName: "Velasco Iglesias", firstName: "Jorge", status: 'disponible' },
  { id: "86", lastName: "Velasco Marcelo", firstName: "Manuel", status: 'disponible' },
  { id: "87", lastName: "Viera Blanco", firstName: "Álvaro", status: 'disponible' },
  { id: "88", lastName: "Von Kursell Pérez De Rada", firstName: "Juan Martín", status: 'disponible' },
  { id: "89", lastName: "Zapata Vitta", firstName: "Fayver Andrés", status: 'disponible' },
];

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PLAYERS);
      return saved ? JSON.parse(saved) : INITIAL_PLAYERS;
    } catch { return INITIAL_PLAYERS; }
  });

  const [deletedPlayers, setDeletedPlayers] = useState<Player[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DELETED);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [sessions, setSessions] = useState<TrainingSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [activeTab, setActiveTab] = useState<'stats' | 'entrenamiento' | 'historial' | 'equipo'>('entrenamiento');
  const [statsPeriod, setStatsPeriod] = useState<'semana' | 'mes' | 'año'>('mes');
  const [searchTerm, setSearchTerm] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState<'todos' | 'activos' | 'lesionados' | 'bloqueados'>('todos');
  const [currentAttendance, setCurrentAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [showAdmin, setShowAdmin] = useState(false);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [selectedForDeletion, setSelectedForDeletion] = useState<Set<string>>(new Set());
  const [selectedPlayerStats, setSelectedPlayerStats] = useState<Player | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [newPlayerForm, setNewPlayerForm] = useState({ firstName: '', lastName: '' });
  const [sessionDetail, setSessionDetail] = useState<TrainingSession | null>(null);

  const chartRef = useRef<HTMLCanvasElement>(null);
  const playerChartRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLDivElement>(null);

  const statsComparison = useMemo(() => {
    const now = new Date();
    let days = statsPeriod === 'semana' ? 7 : statsPeriod === 'año' ? 365 : 30;
    const currentLimit = new Date(); currentLimit.setDate(now.getDate() - days);
    const previousLimit = new Date(); previousLimit.setDate(now.getDate() - (days * 2));
    const getAvg = (list: TrainingSession[]) => {
      if (list.length === 0) return 0;
      let p = 0; let t = 0;
      list.forEach(s => { p += s.attendance.filter(a => a.status === 'presente').length; t += Math.max(s.attendance.length, 1); });
      return t > 0 ? Math.round((p / t) * 100) : 0;
    };
    const c = getAvg(sessions.filter(s => new Date(s.date) >= currentLimit));
    const pr = getAvg(sessions.filter(s => { const d = new Date(s.date); return d >= previousLimit && d < currentLimit; }));
    return { current: c, diff: Math.abs(c - pr), isBetter: (c - pr) >= 0 };
  }, [sessions, statsPeriod]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PLAYERS, JSON.stringify(players));
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    localStorage.setItem(STORAGE_KEY_DELETED, JSON.stringify(deletedPlayers));
  }, [players, sessions, deletedPlayers]);

  const calculatePlayerStats = (playerId: string) => {
    const periods = [{ label: 'Semana', days: 7 }, { label: 'Mes', days: 30 }, { label: 'Año', days: 365 }];
    const now = new Date();
    return periods.map(p => {
      const limit = new Date(); limit.setDate(now.getDate() - p.days);
      const relevant = sessions.filter(s => new Date(s.date) >= limit);
      let pP = 0; let pT = 0; let tP = 0; let tT = 0;
      relevant.forEach(s => {
        const e = s.attendance.find(a => a.playerId === playerId);
        if (e) { pT++; if (e.status === 'presente') pP++; }
        s.attendance.forEach(a => { tT++; if (a.status === 'presente') tP++; });
      });
      return { period: p.label, playerPct: pT > 0 ? Math.round((pP / pT) * 100) : 0, teamPct: tT > 0 ? Math.round((tP / tT) * 100) : 0, isUnderAvg: (pP / Math.max(pT, 1)) < (tP / Math.max(tT, 1)) };
    });
  };

  const generatePDFReport = async () => {
    if (!selectedPlayerStats || !pdfRef.current) return;
    setIsGeneratingPdf(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jspdf.jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Informe_${selectedPlayerStats.lastName}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Error al generar el PDF.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleCardClick = (playerId: string, playerStatus: PlayerStatus) => {
    if (activeTab === 'equipo') {
      if (isDeleteMode) {
        setSelectedForDeletion(prev => {
          const next = new Set(prev);
          if (next.has(playerId)) next.delete(playerId);
          else next.add(playerId);
          return next;
        });
      } else {
        const p = players.find(x => x.id === playerId);
        if (p) setSelectedPlayerStats(p);
      }
      return;
    }
    if (playerStatus === 'bloqueado') return;
    setCurrentAttendance(prev => {
      const current = prev[playerId] || (playerStatus === 'lesionado' ? 'ausente' : 'presente');
      let next: AttendanceStatus;
      if (playerStatus === 'lesionado') next = current === 'ausente' ? 'rehabilitacion' : 'ausente';
      else {
        if (current === 'presente') next = 'ausente';
        else if (current === 'ausente') next = 'rehabilitacion';
        else next = 'presente';
      }
      return { ...prev, [playerId]: next };
    });
  };

  const handleBulkDelete = () => {
    if (selectedForDeletion.size === 0) { setIsDeleteMode(false); return; }
    if (window.confirm(`¿Mover ${selectedForDeletion.size} seleccionados a bajas?`)) {
      const toDelete = players.filter(p => selectedForDeletion.has(p.id));
      const toKeep = players.filter(p => !selectedForDeletion.has(p.id));
      setPlayers(toKeep);
      setDeletedPlayers(prev => [...toDelete, ...prev]);
      setSelectedForDeletion(new Set());
      setIsDeleteMode(false);
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!confirm("Se sustituirán todos los datos. ¿Continuar?")) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: 'array' });
        const importedPlayers: Player[] = XLSX.utils.sheet_to_json(wb.Sheets["Plantilla"]).map((p: any) => ({
          id: p.ID_SISTEMA?.toString() || Math.random().toString(),
          lastName: p.Apellido || '?', firstName: p.Nombre || '?', status: (p['Estado Médico']?.toLowerCase() || 'disponible') as PlayerStatus
        }));
        setPlayers(importedPlayers);
        alert("Restauración completada.");
      } catch { alert("Error al leer Excel."); }
    };
    reader.readAsArrayBuffer(file);
  };

  const exportFullBackup = () => {
    const wb = XLSX.utils.book_new();
    const data = players.map(p => ({ 'ID_SISTEMA': p.id, 'Apellido': p.lastName, 'Nombre': p.firstName, 'Estado Médico': p.status.toUpperCase() }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), "Plantilla");
    XLSX.writeFile(wb, `RUGBY_BACKUP_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const saveSession = () => {
    const active = players.filter(p => p.status !== 'baja');
    const attendance = active.map(p => ({
      playerId: p.id,
      status: p.status === 'bloqueado' ? 'ausente' : (currentAttendance[p.id] || (p.status === 'lesionado' ? 'ausente' : 'presente'))
    }));
    setSessions(prev => [{ id: Date.now().toString(), date: new Date().toISOString(), label: `Entrenamiento ${new Date().toLocaleDateString()}`, attendance }, ...prev]);
    setCurrentAttendance({});
    alert("Sesión guardada.");
  };

  const getCardStyle = (p: Player) => {
    if (activeTab === 'equipo' && isDeleteMode) return selectedForDeletion.has(p.id) ? 'bg-red-50 border-red-600 ring-4 ring-red-200 shadow-lg scale-[1.02]' : 'bg-white border-slate-200 opacity-50 grayscale scale-[0.98]';
    if (p.status === 'bloqueado') return 'bg-slate-100 border-slate-300 text-slate-400 opacity-70 cursor-not-allowed';
    
    const att = currentAttendance[p.id] || (p.status === 'lesionado' ? 'ausente' : 'presente');
    if (p.status === 'lesionado' && att !== 'rehabilitacion') return 'bg-red-600 border-red-700 text-white';
    
    switch (att) {
      case 'presente': return 'bg-emerald-600 border-emerald-700 text-white shadow-md';
      case 'ausente': return 'bg-slate-400 border-slate-500 text-white';
      case 'rehabilitacion': return 'bg-orange-500 border-orange-600 text-white ring-2 ring-orange-200';
      default: return 'bg-white border-slate-200';
    }
  };

  useEffect(() => {
    if (activeTab === 'stats' && chartRef.current) {
      if (window.myChart) window.myChart.destroy();
      const ctx = chartRef.current.getContext('2d');
      const limit = new Date(); limit.setDate(limit.getDate() - (statsPeriod === 'semana' ? 7 : statsPeriod === 'año' ? 365 : 30));
      const data = sessions.filter(s => new Date(s.date) >= limit).reverse();
      window.myChart = new Chart(ctx, {
        type: 'line',
        data: { labels: data.map(s => s.label.replace('Entrenamiento ', '')), datasets: [{ label: '%', data: data.map(s => (s.attendance.filter(a => a.status === 'presente').length / Math.max(s.attendance.length, 1)) * 100), borderColor: '#dc2626', backgroundColor: 'rgba(220, 38, 38, 0.1)', fill: true, tension: 0.3 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
      });
    }
  }, [activeTab, statsPeriod, sessions]);

  useEffect(() => {
    if (selectedPlayerStats && playerChartRef.current) {
      if (window.playerDetailChart) window.playerDetailChart.destroy();
      const stats = calculatePlayerStats(selectedPlayerStats.id);
      window.playerDetailChart = new Chart(playerChartRef.current.getContext('2d'), {
        type: 'bar',
        data: { labels: stats.map(s => s.period), datasets: [{ label: 'Jugador', data: stats.map(s => s.playerPct), backgroundColor: '#dc2626' }, { label: 'Media', data: stats.map(s => s.teamPct), backgroundColor: '#e2e8f0' }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  }, [selectedPlayerStats, sessions]);

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto relative overflow-hidden font-sans border-x border-slate-200 team-bg-pattern">
      <input type="file" ref={fileInputRef} onChange={handleImportBackup} accept=".xlsx, .xls" className="hidden" />

      <header className="bg-red-700 h-12 flex items-center justify-between px-4 shadow-xl z-30">
        <div className="flex items-center gap-2">
          <span className="material-icons text-white text-2xl">sports_rugby</span>
          <h1 className="text-sm font-black text-white uppercase italic">Rugby Manager PRO</h1>
        </div>
        <button onClick={() => setShowAdmin(!showAdmin)} className="text-white/90 p-1"><span className="material-icons">settings</span></button>
      </header>

      <main className="flex-1 overflow-y-auto px-3 py-4 pb-20 scrollbar-hide bg-white/40 backdrop-blur-sm">
        <div className="relative mb-3">
          <input type="text" placeholder="Buscar jugador..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-white border rounded-xl py-2.5 pl-9 text-xs shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-all" />
          <span className="material-icons absolute left-3 top-2.5 text-slate-400 md-18">search</span>
        </div>

        {activeTab === 'entrenamiento' && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex bg-slate-200/60 p-1 rounded-xl text-[7px] font-black uppercase overflow-x-auto gap-1">
              {[
                { id: 'todos', l: 'Todos' },
                { id: 'activos', l: 'Activos' },
                { id: 'lesionados', l: 'Lesionados' },
                { id: 'bloqueados', l: 'Bloqueados' }
              ].map(f => (
                <button key={f.id} onClick={() => setAttendanceFilter(f.id as any)} className={`flex-1 py-1.5 px-2 rounded-lg whitespace-nowrap transition-all ${attendanceFilter === f.id ? 'bg-white shadow text-red-600 scale-105' : 'text-slate-500'}`}>{f.l}</button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {players
                .filter(p => {
                  const matchSearch = `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
                  if (!matchSearch) return false;
                  if (attendanceFilter === 'activos') return p.status === 'disponible';
                  if (attendanceFilter === 'lesionados') return p.status === 'lesionado';
                  if (attendanceFilter === 'bloqueados') return p.status === 'bloqueado';
                  return true;
                })
                .map(p => (
                  <div key={p.id} onClick={() => handleCardClick(p.id, p.status)} className={`px-3 py-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all active:scale-95 ${getCardStyle(p)}`}>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black uppercase leading-tight truncate">{p.lastName}</span>
                      <span className="text-[8px] font-bold opacity-80 truncate">{p.firstName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {p.status === 'bloqueado' && <span className="material-icons text-slate-400 md-14">lock</span>}
                      <div className="w-5 h-5 rounded-md bg-black/10 flex items-center justify-center text-[9px] font-black">
                        {(() => {
                          if (p.status === 'bloqueado') return 'A';
                          const att = currentAttendance[p.id] || (p.status === 'lesionado' ? 'ausente' : 'presente');
                          return att === 'rehabilitacion' ? 'R' : att[0].toUpperCase();
                        })()}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            <button onClick={saveSession} className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl text-xs font-black uppercase shadow-xl sticky bottom-0 border-t border-white/20 active:scale-95 transition-all">Guardar Entrenamiento</button>
          </div>
        )}

        {activeTab === 'equipo' && (
          <div className="space-y-2 animate-fade-in">
            <div className="flex justify-between items-center px-1 mb-2">
              <h2 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{isDeleteMode ? `Seleccionados: ${selectedForDeletion.size}` : 'Plantilla'}</h2>
              <div className="flex gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); isDeleteMode ? handleBulkDelete() : setIsDeleteMode(true); }} 
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-xl transition-all active:scale-90 ${isDeleteMode ? (selectedForDeletion.size > 0 ? 'bg-red-600 animate-bounce' : 'bg-slate-500') : 'bg-red-700'}`}
                >
                  <span className="material-icons">{isDeleteMode ? (selectedForDeletion.size > 0 ? 'delete' : 'check') : 'delete_sweep'}</span>
                </button>
                {!isDeleteMode && <button onClick={() => setShowAddPlayer(true)} className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-lg"><span className="material-icons">person_add</span></button>}
                {isDeleteMode && <button onClick={(e) => { e.stopPropagation(); setIsDeleteMode(false); setSelectedForDeletion(new Set()); }} className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 shadow-lg"><span className="material-icons">close</span></button>}
              </div>
            </div>

            {isDeleteMode && (
              <div className="bg-red-50 p-2.5 rounded-xl mb-2 text-center text-[9px] font-black uppercase text-red-600 animate-pulse border border-red-100 flex items-center justify-center gap-2">
                <span className="material-icons md-14">info</span>
                Toca las tarjetas para marcar y pulsa la papelera roja
              </div>
            )}

            <div className="space-y-1.5">
              {players.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
                <div key={p.id} onClick={() => handleCardClick(p.id, p.status)} className={`px-3 py-3 rounded-xl bg-white border flex items-center justify-between shadow-sm transition-all cursor-pointer ${getCardStyle(p)}`}>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className={`text-[11px] font-black uppercase truncate ${p.status === 'bloqueado' ? 'text-slate-400' : 'text-slate-800'}`}>{p.lastName}</span>
                    <span className={`text-[9px] font-bold truncate ${p.status === 'bloqueado' ? 'text-slate-400' : 'text-slate-500'}`}>{p.firstName}</span>
                  </div>
                  {!isDeleteMode ? (
                    <div className="flex gap-1.5">
                      <button onClick={(e) => { e.stopPropagation(); setPlayers(prev => prev.map(x => x.id === p.id ? { ...x, status: x.status === 'bloqueado' ? 'disponible' : 'bloqueado' } : x)); }} className={`p-2 rounded-xl transition-all ${p.status === 'bloqueado' ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}><span className="material-icons md-18">block</span></button>
                      <button onClick={(e) => { e.stopPropagation(); setPlayers(prev => prev.map(x => x.id === p.id ? { ...x, status: x.status === 'lesionado' ? 'disponible' : 'lesionado' } : x)); }} className={`p-2 rounded-xl transition-all ${p.status === 'lesionado' ? 'bg-red-100 text-red-600 shadow-md border border-red-200' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}><span className="material-icons md-18">medical_services</span></button>
                    </div>
                  ) : (
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${selectedForDeletion.has(p.id) ? 'bg-red-600 border-red-700 text-white' : 'border-slate-300'}`}>
                      {selectedForDeletion.has(p.id) && <span className="material-icons md-18">check</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex bg-slate-200/50 p-1 rounded-xl text-[8px] font-black uppercase">
              {['semana', 'mes', 'año'].map(p => (<button key={p} onClick={() => setStatsPeriod(p as any)} className={`flex-1 py-1.5 rounded-lg ${statsPeriod === p ? 'bg-white shadow text-red-600' : 'text-slate-500'}`}>{p}</button>))}
            </div>
            <div className="bg-white p-3 rounded-2xl border shadow-sm h-48"><canvas ref={chartRef}></canvas></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-4 rounded-2xl border flex flex-col items-center">
                <p className="text-[9px] font-black text-slate-400 uppercase">Asistencia</p>
                <span className="text-3xl font-black">{statsComparison.current}%</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border flex flex-col items-center">
                <p className="text-[9px] font-black text-slate-400 uppercase">Tendencia</p>
                <span className={`text-xl font-black ${statsComparison.isBetter ? 'text-emerald-500' : 'text-red-500'}`}>{statsComparison.isBetter ? '+' : '-'}{statsComparison.diff}%</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'historial' && (
          <div className="space-y-2 animate-fade-in">
            {sessions.map(s => (
              <div key={s.id} className="bg-white rounded-2xl border p-3 flex items-center justify-between shadow-sm border-l-4 border-l-red-600">
                <div className="cursor-pointer" onClick={() => setSessionDetail(s)}>
                  <p className="text-xs font-black uppercase text-slate-800">{s.label}</p>
                  <p className="text-[9px] text-slate-400 uppercase font-bold">{new Date(s.date).toLocaleDateString()} • {s.attendance.filter(a => a.status === 'presente').length} presentes</p>
                </div>
                <button onClick={() => confirm("¿Borrar sesión?") && setSessions(prev => prev.filter(x => x.id !== s.id))} className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"><span className="material-icons">delete</span></button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Estadísticas Jugador */}
      {selectedPlayerStats && (
        <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm z-[250] flex flex-col animate-fade-in">
          <div className="bg-white flex-1 mt-10 rounded-t-3xl flex flex-col overflow-hidden border-t-4 border-red-700">
            <header className="px-6 py-4 flex items-center justify-between border-b">
              <div><h3 className="text-sm font-black uppercase">{selectedPlayerStats.lastName}</h3><p className="text-[10px] font-bold text-slate-400">{selectedPlayerStats.firstName}</p></div>
              <button onClick={() => setSelectedPlayerStats(null)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><span className="material-icons">close</span></button>
            </header>
            <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-hide">
              <div className="h-40 bg-slate-50 rounded-2xl p-2 border"><canvas ref={playerChartRef}></canvas></div>
              <div className="grid grid-cols-1 gap-3">
                {calculatePlayerStats(selectedPlayerStats.id).map(stat => (
                  <div key={stat.period} className="bg-slate-50 border rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div><span className="text-[10px] font-black text-slate-400 uppercase">{stat.period}</span><div className="flex items-baseline gap-2"><span className={`text-2xl font-black ${stat.isUnderAvg ? 'text-red-600' : 'text-slate-800'}`}>{stat.playerPct}%</span>{stat.isUnderAvg && <span className="material-icons text-red-500 md-14 animate-pulse">warning</span>}</div></div>
                    <div className="text-right"><span className="text-[8px] font-black text-slate-400 uppercase italic">Media Equipo</span><span className="text-lg font-black text-slate-300">{stat.teamPct}%</span></div>
                  </div>
                ))}
              </div>
            </div>
            <footer className="p-5 bg-slate-50 border-t space-y-2">
              <button onClick={generatePDFReport} disabled={isGeneratingPdf} className="w-full bg-red-700 text-white py-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase shadow-xl active:scale-95 transition-all disabled:opacity-50">
                <span className="material-icons">{isGeneratingPdf ? 'sync' : 'picture_as_pdf'}</span> {isGeneratingPdf ? 'Generando...' : 'Descargar Informe PDF'}
              </button>
              <button onClick={() => setSelectedPlayerStats(null)} className="w-full text-[10px] font-black uppercase text-slate-400 py-3 hover:text-slate-600 transition-colors">Cerrar</button>
            </footer>
          </div>
          <div id="pdf-report-container" ref={pdfRef} style={{ position: 'absolute', left: '-9999px', width: '800px', background: 'white', padding: '40px' }}>
            <h1 className="text-3xl font-black text-red-700 uppercase border-b-4 border-red-700 pb-4 mb-6 italic">Rugby Manager PRO - Informe</h1>
            <div className="mb-10 p-6 bg-slate-50 rounded-3xl border border-slate-200">
              <h2 className="text-4xl font-black uppercase text-slate-800">{selectedPlayerStats.lastName}</h2>
              <h3 className="text-xl font-bold text-slate-400 uppercase tracking-widest">{selectedPlayerStats.firstName}</h3>
            </div>
            <div className="grid grid-cols-3 gap-6">
              {calculatePlayerStats(selectedPlayerStats.id).map(s => (
                <div key={s.period} className={`p-6 rounded-3xl border text-center ${s.isUnderAvg ? 'bg-red-50' : 'bg-white'}`}>
                  <p className="text-xs font-black text-slate-400 uppercase">{s.period}</p>
                  <p className={`text-5xl font-black ${s.isUnderAvg ? 'text-red-600' : 'text-emerald-600'}`}>{s.playerPct}%</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">Media Equipo: {s.teamPct}%</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAdmin && (
        <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-md z-[100] flex items-end animate-fade-in">
          <div className="bg-white w-full rounded-t-3xl p-6 pb-12 space-y-4 shadow-2xl animate-slide-up border-t-8 border-t-red-700">
            <h3 className="text-xs font-black uppercase text-slate-800 border-b pb-2 flex justify-between">Administración <span className="text-[8px] opacity-30">V3.1.2</span></h3>
            <button onClick={exportFullBackup} className="w-full p-4 text-xs font-black uppercase bg-emerald-700 text-white rounded-2xl shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"><span className="material-icons">save_alt</span> Exportar Excel</button>
            <button onClick={() => fileInputRef.current?.click()} className="w-full p-4 text-xs font-black uppercase bg-blue-700 text-white rounded-2xl shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"><span className="material-icons">publish</span> Importar Excel</button>
            <button onClick={() => setShowAdmin(false)} className="w-full py-3 text-slate-400 font-black uppercase text-xs">Cerrar</button>
          </div>
        </div>
      )}

      <nav className="bg-white border-t h-16 flex items-center justify-around fixed bottom-0 inset-x-0 max-w-md mx-auto z-40 shadow-[0_-4px_15px_rgba(0,0,0,0.05)]">
        {[ 
          { id: 'stats', l: 'Stats', i: 'insights' }, 
          { id: 'entrenamiento', l: 'Campo', i: 'fitness_center' }, 
          { id: 'historial', l: 'Hist', i: 'history' }, 
          { id: 'equipo', l: 'Team', i: 'groups' } 
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`flex flex-col items-center gap-1 transition-all flex-1 ${activeTab === t.id ? 'text-red-700 scale-110 font-bold' : 'text-slate-300 opacity-60'}`}>
            <span className="material-icons">{t.i}</span><span className="text-[7px] font-black uppercase tracking-tighter">{t.l}</span>
          </button>
        ))}
      </nav>

      <style>{`
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .team-bg-pattern {
          background-color: #ffffff;
          background-image: linear-gradient(135deg, rgba(220, 38, 38, 0.02) 25%, transparent 25%), linear-gradient(225deg, rgba(220, 38, 38, 0.02) 25%, transparent 25%);
          background-size: 30px 30px; background-repeat: repeat;
        }
      `}</style>
    </div>
  );
};

export default App;
