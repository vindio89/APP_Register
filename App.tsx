
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Users, 
  Plus, 
  Download, 
  Search,
  History as HistoryIcon,
  Home as HomeIcon,
  Trash2,
  FileSpreadsheet,
  Settings,
  HeartPulse,
  Stethoscope,
  ChevronRight,
  Database,
  Upload,
  Check,
  CheckCircle2,
  XCircle,
  BarChart3,
  TrendingUp,
  Award,
  ShieldAlert,
  CalendarDays,
  UserPlus,
  UserMinus,
  Edit2,
  X,
  Cloud
} from 'lucide-react';
import { PLAYERS_LIST } from './constants';
import { Session, View, AttendanceRecord, Player, AttendanceStatus, PlayerStatus } from './types';
import { exportSessionToExcel, exportAllSessionsToExcel } from './utils/excelExport';

const SESSIONS_STORAGE_KEY = 'rugby_db_sessions';
const PLAYERS_STORAGE_KEY = 'rugby_db_players';
const TEAM_LOGO_URL = "https://cdn-icons-png.flaticon.com/512/1508/1508520.png"; 

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Estados para gestión de jugadores
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPlayer, setNewPlayer] = useState({ firstName: '', lastName: '' });
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);

  const isVercel = window.location.hostname.includes('vercel.app');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const savedSessions = localStorage.getItem(SESSIONS_STORAGE_KEY);
    const savedPlayers = localStorage.getItem(PLAYERS_STORAGE_KEY);
    if (savedSessions) setSessions(JSON.parse(savedSessions));
    if (savedPlayers) {
      setPlayers(JSON.parse(savedPlayers));
    } else {
      setPlayers(PLAYERS_LIST);
      localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(PLAYERS_LIST));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (players.length > 0) {
      localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));
    }
  }, [players]);

  // --- LÓGICA DE JUGADORES ---
  const addPlayer = () => {
    if (!newPlayer.firstName || !newPlayer.lastName) return;
    const player: Player = {
      id: Date.now().toString(),
      firstName: newPlayer.firstName,
      lastName: newPlayer.lastName,
      status: 'active'
    };
    setPlayers(prev => [...prev, player]);
    setNewPlayer({ firstName: '', lastName: '' });
    setShowAddModal(false);
  };

  const togglePlayerInjury = (id: string) => {
    setPlayers(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, status: p.status === 'injured' ? 'active' : 'injured' };
      }
      return p;
    }));
  };

  const deletePlayer = (id: string) => {
    if (confirm('¿Eliminar definitivamente a este jugador?')) {
      setPlayers(prev => prev.filter(p => p.id !== id));
    }
  };

  // --- LÓGICA DE SESIONES ---
  const startNewSession = () => {
    const eligiblePlayers = players.filter(p => p.status !== 'inactive');
    const initialRecords = eligiblePlayers.map(p => ({
      playerId: p.id,
      status: (p.status === 'injured' ? 'absent' : 'present') as AttendanceStatus
    }));
    setCurrentRecords(initialRecords);
    setSessionDate(new Date().toISOString().split('T')[0]);
    setView('new-session');
  };

  const cycleAttendance = (playerId: string) => {
    setCurrentRecords(prev => prev.map(r => {
      if (r.playerId === playerId) {
        const player = players.find(p => p.id === playerId);
        // Si está lesionado, priorizamos Rehab. Si está sano, ciclo normal.
        let statuses: AttendanceStatus[] = ['present', 'absent', 'rehab'];
        const nextIdx = (statuses.indexOf(r.status) + 1) % statuses.length;
        return { ...r, status: statuses[nextIdx] };
      }
      return r;
    }));
  };

  const saveSession = () => {
    const newSession: Session = {
      id: Date.now().toString(),
      date: new Date(sessionDate).toISOString(),
      title: sessionTitle || 'Entrenamiento',
      records: currentRecords
    };
    setSessions(prev => [newSession, ...prev]);
    setView('dashboard');
  };

  // --- GESTIÓN DE BASE DE DATOS ---
  // Fix for exportFullDatabase error
  const exportFullDatabase = () => {
    const data = {
      sessions,
      players,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rugby_manager_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Fix for importDatabase error
  const importDatabase = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        if (data.sessions && data.players) {
          if (confirm('Esto reemplazará todos los datos actuales. ¿Continuar?')) {
            setSessions(data.sessions);
            setPlayers(data.players);
            alert('Datos importados correctamente');
          }
        } else {
          alert('Formato de archivo no válido');
        }
      } catch (err) {
        alert('Error al leer el archivo');
      }
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  // --- CÁLCULOS ESTADÍSTICOS ---
  const teamStats = useMemo(() => {
    if (sessions.length === 0) return null;
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weeklySessions = sessions.filter(s => new Date(s.date) >= oneWeekAgo);
    
    const calculateAvg = (sessList: Session[]) => {
      if (sessList.length === 0) return 0;
      const totals = sessList.reduce((acc, s) => {
        // Contamos tanto Presente como Rehab como asistencia positiva
        const present = s.records.filter(r => r.status === 'present' || r.status === 'rehab').length;
        return { present: acc.present + present, total: acc.total + s.records.length };
      }, { present: 0, total: 0 });
      return Math.round((totals.present / totals.total) * 100);
    };

    const playerRanking = players.map(p => {
      const appearances = sessions.reduce((acc, s) => {
        const rec = s.records.find(r => r.playerId === p.id);
        return acc + (rec?.status === 'present' || rec?.status === 'rehab' ? 1 : 0);
      }, 0);
      const percentage = sessions.length > 0 ? Math.round((appearances / sessions.length) * 100) : 0;
      return { ...p, appearances, percentage };
    }).sort((a, b) => b.percentage - a.percentage);

    return {
      weeklyAvg: calculateAvg(weeklySessions),
      seasonalAvg: calculateAvg(sessions),
      totalSessions: sessions.length,
      topPlayers: playerRanking.slice(0, 5),
      lowAttendance: playerRanking.filter(p => p.percentage < 50 && p.status === 'active').slice(0, 5),
      weeklyCount: weeklySessions.length
    };
  }, [sessions, players]);

  const statsDashboard = useMemo(() => {
    if (sessions.length === 0) return { avg: 0, last: 0 };
    const lastS = sessions[0];
    const presentLast = lastS.records.filter(r => r.status === 'present' || r.status === 'rehab').length;
    return { avg: Math.round((sessions.reduce((acc, s) => acc + s.records.filter(r => r.status === 'present' || r.status === 'rehab').length, 0) / (sessions.length * (players.length || 1))) * 100), last: presentLast };
  }, [sessions, players]);

  const [sessionTitle, setSessionTitle] = useState('Entrenamiento');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentRecords, setCurrentRecords] = useState<AttendanceRecord[]>([]);

  return (
    <div className="min-h-screen pb-24 max-w-md mx-auto bg-stripes relative overflow-x-hidden border-x border-slate-200 shadow-2xl">
      <div className="header-stripes"></div>

      <header className="bg-red-700 text-white p-6 rounded-b-[2rem] shadow-xl sticky top-0 z-50 border-b-4 border-red-800">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-1 rounded-full shadow-inner w-14 h-14 flex items-center justify-center">
              <img src={TEAM_LOGO_URL} alt="Logo" className="w-10 h-10 object-contain" />
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase italic leading-none">Rugby Manager</h1>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-red-100 text-[8px] font-bold uppercase tracking-widest">
                  {isOnline ? 'Conectado' : 'Modo Campo'}
                </p>
                <span className={`w-1.5 h-1.5 rounded-full ${isVercel ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
                <p className="text-red-100 text-[8px] font-bold uppercase tracking-widest">
                  {isVercel ? 'Cloud Mode' : 'Local Host'}
                </p>
              </div>
            </div>
          </div>
          <button onClick={() => setView('admin')} className="bg-red-600 p-2 rounded-xl border border-red-500 shadow-lg active:scale-95 transition-transform">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="p-4">
        {view === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl shadow-sm border-l-4 border-emerald-500">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-wider">Último Entrenamiento</p>
                <p className="text-3xl font-black text-slate-800">{statsDashboard.last}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border-l-4 border-red-600">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-wider">Media Global</p>
                <p className="text-3xl font-black text-slate-800">{statsDashboard.avg}%</p>
              </div>
            </div>

            <button onClick={startNewSession} className="w-full bg-red-600 text-white font-black py-5 rounded-2xl shadow-[0_8px_0_0_rgba(153,27,27,1)] active:shadow-none active:translate-y-2 transition-all flex items-center justify-center gap-3">
              <Plus className="w-6 h-6 stroke-[3px]" /> PASAR LISTA
            </button>

            <section className="space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="font-black text-lg text-slate-800 uppercase italic">Actividad Reciente</h2>
                <button onClick={() => setView('stats')} className="text-red-600 text-[10px] font-black uppercase flex items-center gap-1">Ver Análisis <ChevronRight className="w-3 h-3" /></button>
              </div>
              {sessions.length === 0 ? (
                <div className="bg-white/50 border-2 border-dashed border-slate-200 p-8 rounded-2xl text-center">
                  <p className="text-slate-400 text-[10px] font-black uppercase">No hay entrenamientos guardados</p>
                </div>
              ) : sessions.slice(0, 3).map(s => (
                <div key={s.id} className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between border border-slate-100">
                  <div className="flex items-center gap-3">
                    <HistoryIcon className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-black text-slate-800 uppercase text-xs">{s.title}</p>
                      <p className="text-[10px] font-bold text-slate-400">{new Date(s.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button onClick={() => exportSessionToExcel(s, players)} className="bg-slate-50 p-2 rounded-lg text-slate-400 active:scale-90 transition-transform"><Download className="w-4 h-4" /></button>
                </div>
              ))}
            </section>
          </div>
        )}

        {view === 'stats' && (
          <div className="space-y-6 animate-in slide-in-from-right duration-300 pb-10">
            <div className="flex justify-between items-center px-1">
              <h2 className="font-black text-xl text-slate-800 uppercase italic">Análisis Equipo</h2>
              <button onClick={() => setView('dashboard')} className="text-red-600 font-black uppercase text-xs">Cerrar</button>
            </div>

            {teamStats ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10"><TrendingUp className="w-12 h-12" /></div>
                    <p className="text-slate-400 text-[9px] font-black uppercase tracking-wider">Últimos 7 días</p>
                    <p className="text-4xl font-black text-red-600">{teamStats.weeklyAvg}%</p>
                    <p className="text-[8px] text-slate-400 mt-1 uppercase font-bold">{teamStats.weeklyCount} entrenos</p>
                  </div>
                  <div className="bg-slate-900 p-5 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10"><CalendarDays className="w-12 h-12 text-white" /></div>
                    <p className="text-slate-500 text-[9px] font-black uppercase tracking-wider">Temporada</p>
                    <p className="text-4xl font-black text-white">{teamStats.seasonalAvg}%</p>
                    <p className="text-[8px] text-slate-500 mt-1 uppercase font-bold">{teamStats.totalSessions} total</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                  <h3 className="font-black uppercase text-xs text-slate-800 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" /> TOP COMPROMISO
                  </h3>
                  <div className="space-y-3">
                    {teamStats.topPlayers.map((p, idx) => (
                      <div key={p.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${idx === 0 ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>{idx + 1}</span>
                          <div>
                            <p className="text-[11px] font-black uppercase text-slate-700">{p.lastName}</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase">{p.appearances} asist.</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] font-black text-slate-800">{p.percentage}%</span>
                          <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: `${p.percentage}%` }}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white/50 border-2 border-dashed border-slate-200 p-12 rounded-3xl text-center">
                <BarChart3 className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400 text-[10px] font-black uppercase leading-relaxed">Sin datos suficientes</p>
              </div>
            )}
          </div>
        )}

        {view === 'new-session' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="bg-white p-4 rounded-2xl shadow-xl space-y-3">
              <input type="text" value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2 font-bold focus:border-red-500 outline-none" />
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl pl-9 pr-4 py-2 font-bold outline-none" placeholder="Buscar jugador..." />
              </div>
            </div>

            <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
              {players.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())).sort((a,b) => a.lastName.localeCompare(b.lastName)).map(p => {
                const record = currentRecords.find(r => r.playerId === p.id);
                if (!record) return null;
                const status = record.status;
                return (
                  <div key={p.id} onClick={() => cycleAttendance(p.id)} className={`p-4 rounded-xl border-2 transition-all flex items-center justify-between cursor-pointer ${status === 'present' ? 'bg-emerald-50 border-emerald-200' : status === 'rehab' ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-100 opacity-60'}`}>
                    <div className="min-w-0">
                      <p className="font-black uppercase truncate text-sm text-slate-800">{p.lastName} <span className="text-[10px] font-bold text-slate-400 ml-1">{p.firstName}</span></p>
                      {p.status === 'injured' && <p className="text-[9px] font-black text-red-500 flex items-center gap-1 uppercase mt-0.5 animate-pulse"><Stethoscope className="w-3 h-3" /> Baja Médica</p>}
                    </div>
                    <div className="flex items-center">
                      {status === 'present' && <CheckCircle2 className="w-7 h-7 text-emerald-600" />}
                      {status === 'rehab' && <HeartPulse className="w-7 h-7 text-amber-500" />}
                      {status === 'absent' && <XCircle className="w-7 h-7 text-slate-300" />}
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={saveSession} className="w-full bg-red-700 text-white font-black py-4 rounded-xl shadow-lg uppercase text-sm border-b-4 border-red-900 active:translate-y-1 active:border-b-0 transition-all">Guardar Lista</button>
          </div>
        )}

        {view === 'players' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex justify-between items-center px-1">
              <h2 className="font-black text-xl text-slate-800 uppercase italic">Equipo</h2>
              <button onClick={() => setShowAddModal(true)} className="bg-red-600 text-white p-2 rounded-xl shadow-md active:scale-95 transition-transform"><UserPlus className="w-5 h-5" /></button>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl pl-9 pr-4 py-2 font-bold outline-none" placeholder="Buscar jugador..." />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-50">
              {players.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())).sort((a,b) => a.lastName.localeCompare(b.lastName)).map(p => (
                <div key={p.id} className="p-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-black text-slate-800 uppercase text-sm truncate">{p.lastName} <span className="text-[10px] font-bold text-slate-400">{p.firstName}</span></p>
                    <div className="flex gap-1 mt-1">
                      <span className={`text-[7px] font-black uppercase px-1.5 py-0.5 rounded ${p.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                        {p.status === 'active' ? 'Disponible' : 'Baja Médica'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => togglePlayerInjury(p.id)} className={`p-2 rounded-lg transition-colors ${p.status === 'injured' ? 'bg-red-100 text-red-600' : 'bg-slate-50 text-slate-400 hover:text-red-600'}`}>
                      <Stethoscope className="w-4 h-4" />
                    </button>
                    <button onClick={() => deletePlayer(p.id)} className="bg-slate-50 p-2 rounded-lg text-slate-300 hover:text-red-500 transition-colors">
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* MODAL AÑADIR JUGADOR */}
            {showAddModal && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                <div className="bg-white w-full rounded-[2.5rem] p-8 shadow-2xl relative animate-in zoom-in-95 duration-200">
                  <button onClick={() => setShowAddModal(false)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-500"><X className="w-6 h-6" /></button>
                  <h3 className="font-black text-2xl text-slate-800 uppercase italic mb-6">Nuevo Fichaje</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-1 block">Apellidos</label>
                      <input type="text" value={newPlayer.lastName} onChange={(e) => setNewPlayer({...newPlayer, lastName: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 font-bold focus:border-red-500 outline-none" placeholder="Ej: Aguilar Dávila" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-1 block">Nombre</label>
                      <input type="text" value={newPlayer.firstName} onChange={(e) => setNewPlayer({...newPlayer, firstName: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 font-bold focus:border-red-500 outline-none" placeholder="Ej: Álvaro" />
                    </div>
                    <button onClick={addPlayer} className="w-full bg-red-600 text-white font-black py-4 rounded-2xl shadow-lg uppercase text-sm border-b-4 border-red-800 active:translate-y-1 active:border-b-0 transition-all mt-4">Confirmar Alta</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'history' && (
          <div className="space-y-4 animate-in fade-in duration-300">
             <div className="flex justify-between items-center px-1">
              <h2 className="font-black text-xl text-slate-800 uppercase italic">Historial</h2>
              <button onClick={() => exportAllSessionsToExcel(sessions, players)} className="bg-emerald-600 text-white px-3 py-1.5 rounded-full text-[10px] font-black uppercase flex items-center gap-1 shadow-md active:scale-95 transition-transform"><FileSpreadsheet className="w-3 h-3" /> Excel Completo</button>
            </div>
            <div className="space-y-4">
              {sessions.length === 0 ? (
                 <div className="bg-white/50 border-2 border-dashed border-slate-200 p-12 rounded-2xl text-center">
                  <p className="text-slate-400 text-[10px] font-black uppercase">No hay registros</p>
                </div>
              ) : sessions.map(s => (
                <div key={s.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                  <div>
                    <h3 className="font-black text-slate-800 uppercase text-sm">{s.title}</h3>
                    <p className="text-[10px] font-bold text-slate-400">{new Date(s.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => exportSessionToExcel(s, players)} className="bg-emerald-50 text-emerald-600 p-2 rounded-lg active:scale-90 transition-transform"><Download className="w-4 h-4" /></button>
                    <button onClick={() => { if(confirm('¿Borrar esta sesión?')) setSessions(sessions.filter(x => x.id !== s.id)) }} className="bg-slate-50 text-slate-300 p-2 rounded-lg active:scale-90 transition-transform"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'admin' && (
          <div className="space-y-6 pb-20">
            <div className="flex justify-between items-center px-1">
              <h2 className="font-black text-xl text-slate-800 uppercase italic">Configuración</h2>
              <button onClick={() => setView('dashboard')} className="text-red-600 font-black uppercase text-xs">Cerrar</button>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100 space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-black text-white p-2 rounded-lg"><Cloud className="w-5 h-5" /></div>
                <div>
                  <h3 className="font-black uppercase text-xs text-slate-800">Despliegue en Vercel</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Pasos para el móvil</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="bg-red-700 text-white w-6 h-6 rounded-full flex items-center justify-center font-black text-[10px] shrink-0">1</div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-700">Instala Vercel CLI</p>
                    <code className="block bg-slate-900 text-emerald-400 p-2 rounded-lg font-mono text-[9px] mt-1 select-all">npm i -g vercel</code>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="bg-red-700 text-white w-6 h-6 rounded-full flex items-center justify-center font-black text-[10px] shrink-0">2</div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-700">Despliega</p>
                    <code className="block bg-slate-900 text-emerald-400 p-2 rounded-lg font-mono text-[9px] mt-1 select-all">vercel</code>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4">
              <h3 className="font-black uppercase text-xs text-slate-500 flex items-center gap-2">
                <Database className="w-4 h-4" /> Copia de Seguridad
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={exportFullDatabase} className="bg-white p-4 rounded-2xl flex flex-col items-center gap-2 border border-slate-100 active:scale-95 transition-all shadow-sm">
                  <Download className="w-6 h-6 text-emerald-600" />
                  <span className="text-[9px] font-black uppercase text-slate-400">Exportar</span>
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="bg-white p-4 rounded-2xl flex flex-col items-center gap-2 border border-slate-100 active:scale-95 transition-all shadow-sm">
                  <Upload className="w-6 h-6 text-amber-600" />
                  <span className="text-[9px] font-black uppercase text-slate-400">Importar</span>
                </button>
              </div>
              <input type="file" ref={fileInputRef} onChange={importDatabase} accept=".json" className="hidden" />
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-md bg-white border-t border-slate-100 py-4 px-6 flex justify-between items-center z-50 shadow-2xl rounded-t-3xl">
        <button onClick={() => setView('dashboard')} className={`flex flex-col items-center gap-1 transition-all ${view === 'dashboard' ? 'text-red-600 scale-110' : 'text-slate-400 opacity-60'}`}><HomeIcon className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-tighter">Inicio</span></button>
        <button onClick={() => setView('stats')} className={`flex flex-col items-center gap-1 transition-all ${view === 'stats' ? 'text-red-600 scale-110' : 'text-slate-400 opacity-60'}`}><BarChart3 className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-tighter">Stats</span></button>
        <button onClick={startNewSession} className={`flex flex-col items-center gap-1 transition-all ${view === 'new-session' ? 'text-red-600 scale-110' : 'text-slate-400 opacity-60'}`}><Plus className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-tighter">Lista</span></button>
        <button onClick={() => setView('history')} className={`flex flex-col items-center gap-1 transition-all ${view === 'history' ? 'text-red-600 scale-110' : 'text-slate-400 opacity-60'}`}><HistoryIcon className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-tighter">Historial</span></button>
        <button onClick={() => setView('players')} className={`flex flex-col items-center gap-1 transition-all ${view === 'players' ? 'text-red-600 scale-110' : 'text-slate-400 opacity-60'}`}><Users className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-tighter">Equipo</span></button>
      </nav>
    </div>
  );
};

export default App;
