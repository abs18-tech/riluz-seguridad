"use client";
import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  Trash2, 
  ShieldCheck, 
  FolderPlus, 
  Download, 
  Calendar, 
  Plus, 
  MapPin, 
  AlertTriangle, 
  Clock,
  ExternalLink
} from 'lucide-react';

export default function AdminPanelRiluz() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [recorridos, setRecorridos] = useState<any[]>([]);
  const [servicios, setServicios] = useState<any[]>([]);
  const [nuevoServicio, setNuevoServicio] = useState('');
  const [filtroServicio, setFiltroServicio] = useState('TODOS');
  const [filtroFecha, setFiltroFecha] = useState(new Date().toISOString().split('T')[0]);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const router = useRouter();

  const fetchData = useCallback(async () => {
    // 1. Cargar Carpetas (Servicios)
    const { data: s } = await supabase.from('servicios').select('*').order('nombre', { ascending: true });
    setServicios(s || []);

    // 2. Cargar Usuarios
    const { data: u } = await supabase.from('perfiles').select('*').order('nombre_completo');
    setUsuarios(u || []);

    // 3. Cargar Recorridos con filtros
    let query = supabase.from('recorridos').select('*')
      .gte('fecha_hora', `${filtroFecha}T00:00:00`)
      .lte('fecha_hora', `${filtroFecha}T23:59:59`);

    if (filtroServicio !== 'TODOS') {
      query = query.eq('servicio', filtroServicio);
    }
    
    const { data: r } = await query.order('fecha_hora', { ascending: false });
    setRecorridos(r || []);
  }, [filtroFecha, filtroServicio]);

  useEffect(() => {
    async function verificar() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push('/auth');
      const { data: p } = await supabase.from('perfiles').select('rol').eq('id', user.id).single();
      if (p?.rol !== 'admin') {
        router.push('/dashboard');
      } else {
        setAutorizado(true);
        fetchData();
      }
      setCargando(false);
    }
    verificar();
  }, [router, fetchData]);

  const crearCarpeta = async () => {
    if (!nuevoServicio) return;
    const { error } = await supabase.from('servicios').insert([{ nombre: nuevoServicio.toUpperCase() }]);
    if (error) alert("La carpeta ya existe o hubo un error.");
    else { setNuevoServicio(''); fetchData(); }
  };

  const eliminarUsuario = async (id: string, nombre: string) => {
    if (window.confirm(`¿Eliminar a ${nombre} de Riluz?`)) {
      await supabase.from('perfiles').delete().eq('id', id);
      fetchData();
    }
  };

  const cambiarServicio = async (id: string, serv: string) => {
    await supabase.from('perfiles').update({ servicio: serv }).eq('id', id);
    fetchData();
  };

  if (cargando) return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
      <div className="text-center animate-pulse">
        <ShieldCheck size={50} className="text-blue-500 mx-auto mb-4" />
        <p className="text-blue-500 font-black uppercase text-xs tracking-[0.3em]">Cargando Central Riluz...</p>
      </div>
    </div>
  );
  
  if (!autorizado) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tighter flex items-center gap-2 text-slate-900 uppercase">
              <ShieldCheck size={40} className="text-blue-600" /> Riluz <span className="text-blue-600">Admin</span>
            </h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em]">Gestión de Seguridad Privada</p>
          </div>
          <button onClick={() => { supabase.auth.signOut(); router.push('/auth'); }} className="bg-white border border-slate-200 text-slate-500 px-6 py-2 rounded-xl font-bold text-xs hover:bg-red-50 hover:text-red-600 transition-all">
            CERRAR SESIÓN
          </button>
        </header>

        {/* CREADOR DE CARPETAS */}
        <div className="bg-white p-6 rounded-[2rem] shadow-sm mb-8 border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-widest min-w-fit">
            <FolderPlus size={20}/> Nueva Carpeta:
          </div>
          <input 
            type="text" 
            placeholder="EJ: RESIDENCIAS EL PARQUE"
            className="flex-grow bg-slate-50 border-none rounded-xl p-4 text-sm font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500"
            value={nuevoServicio}
            onChange={(e) => setNuevoServicio(e.target.value)}
          />
          <button onClick={crearCarpeta} className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center gap-2">
            <Plus size={20}/> CREAR
          </button>
        </div>

        {/* FILTROS */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-4 items-center">
          <button onClick={() => setFiltroServicio('TODOS')} className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase transition-all ${filtroServicio === 'TODOS' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-400 border border-slate-100'}`}>
            TODOS
          </button>
          {servicios.map(s => (
            <button key={s.id} onClick={() => setFiltroServicio(s.nombre)} className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase transition-all whitespace-nowrap ${filtroServicio === s.nombre ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-400 border border-slate-100'}`}>
              {s.nombre}
            </button>
          ))}
          <div className="ml-auto bg-white border border-slate-100 p-2 rounded-2xl flex items-center gap-2">
            <Calendar size={16} className="text-blue-500 ml-2" />
            <input type="date" value={filtroFecha} onChange={(e) => setFiltroFecha(e.target.value)} className="bg-transparent border-none p-2 font-bold text-slate-600 text-xs outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* LISTA DE REPORTES */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-black text-slate-400 text-[10px] uppercase tracking-widest mb-4">Actividad Reciente</h2>
            {recorridos.length === 0 ? (
              <div className="bg-white p-20 rounded-[3rem] text-center border-2 border-dashed border-slate-200 text-slate-300 font-bold uppercase text-xs">Sin registros hoy</div>
            ) : (
              recorridos.map(r => (
                <div key={r.id} className={`bg-white p-6 rounded-[2.5rem] shadow-sm border transition-all ${r.es_emergencia ? 'border-red-500 bg-red-50/30' : 'border-slate-100'}`}>
                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    {/* Imagen / Icono */}
                    <div className={`w-20 h-20 rounded-3xl flex items-center justify-center overflow-hidden shrink-0 border ${r.es_emergencia ? 'bg-red-100 border-red-200' : 'bg-slate-50 border-slate-100'}`}>
                      {r.fotos?.[0] ? (
                        <img src={r.fotos[0]} className="w-full h-full object-cover" alt="Evidencia" />
                      ) : (
                        r.es_emergencia ? <AlertTriangle size={30} className="text-red-500 animate-pulse" /> : <Clock size={30} className="text-slate-300" />
                      )}
                    </div>

                    {/* Información Principal */}
                    <div className="flex-grow text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                        <h4 className={`font-black uppercase text-base ${r.es_emergencia ? 'text-red-600' : 'text-slate-900'}`}>
                          {r.es_emergencia && "🚨 "}{r.punto_nombre}
                        </h4>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${r.es_emergencia ? 'bg-red-600 text-white' : 'bg-blue-100 text-blue-600'}`}>
                          {r.servicio}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 font-medium italic mb-2">"{r.novedad}"</p>
                      
                      {/* REPRODUCTOR DE AUDIO */}
                      {r.audio_url && (
                        <div className="flex items-center gap-2 mt-3 bg-slate-100 w-fit p-2 rounded-xl border border-slate-200">
                          <p className="text-[8px] font-black text-slate-500 uppercase ml-2">Audio Reporte:</p>
                          <audio src={r.audio_url} controls className="h-6 w-40" />
                        </div>
                      )}
                    </div>

                    {/* Acciones y GPS */}
                    <div className="shrink-0 flex flex-col items-center md:items-end gap-2 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                      <p className="text-sm font-black text-slate-900">{new Date(r.fecha_hora).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      <a 
                        href={`https://www.google.com/maps?q=${r.ubicacion?.lat},${r.ubicacion?.lng}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-2 text-[10px] font-black text-blue-600 bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-600 hover:text-white transition-all"
                      >
                        <MapPin size={14} /> VER GPS
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* PANEL LATERAL: PERSONAL */}
          <div className="space-y-4">
            <h2 className="font-black text-slate-400 text-[10px] uppercase tracking-widest mb-4">Personal de Guardia</h2>
            <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100">
              <div className="space-y-6">
                {usuarios.map(u => (
                  <div key={u.id} className="border-b border-slate-50 pb-4 last:border-0">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-black text-slate-800 text-xs uppercase truncate pr-2">{u.nombre_completo}</p>
                      <button onClick={() => eliminarUsuario(u.id, u.nombre_completo)} className="text-slate-300 hover:text-red-500 transition-colors">
                        <Trash2 size={14}/>
                      </button>
                    </div>
                    <p className="text-[8px] text-slate-400 font-bold uppercase mb-1">Carpeta Asignada:</p>
                    <select 
                      value={u.servicio || 'GENERAL'}
                      onChange={(e) => cambiarServicio(u.id, e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl p-3 text-[10px] font-black uppercase outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value="GENERAL">GENERAL</option>
                      {servicios.map(s => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}