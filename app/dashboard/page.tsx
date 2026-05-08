"use client";
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  ShieldCheck, Camera, Mic, Square, CheckCircle, 
  Loader2, QrCode, AlertTriangle, MapPin 
} from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function DashboardOperador() {
  const [perfil, setPerfil] = useState<any>(null);
  const [puntoNombre, setPuntoNombre] = useState('');
  const [novedad, setNovedad] = useState('');
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  
  // Multimedia y Pánico
  const [fotoUrl, setFotoUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [grabando, setGrabando] = useState(false);
  const [subiendoArchivo, setSubiendoArchivo] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    obtenerPerfil();
    const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
    scanner.render((text) => {
      setPuntoNombre(text.toUpperCase());
      scanner.clear().catch(e => console.error(e));
    }, (error) => {});
    return () => { scanner.clear().catch(e => {}); };
  }, []);

  async function obtenerPerfil() {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('perfiles').select('*').eq('id', user.id).single();
      setPerfil(data);
    }
  }

  const capturarFoto = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    setSubiendoArchivo(true);
    const fileName = `foto_${Date.now()}.jpg`;
    const { data } = await supabase.storage.from('fotos-recorridos').upload(fileName, file);
    if (data) {
      const { data: { publicUrl } } = supabase.storage.from('fotos-recorridos').getPublicUrl(fileName);
      setFotoUrl(publicUrl);
    }
    setSubiendoArchivo(false);
  };

  const manejarGrabacion = async () => {
    if (!grabando) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      const chunks: any[] = [];
      mediaRecorder.current.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.current.onstop = async () => {
        setSubiendoArchivo(true);
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const fileName = `audio_${Date.now()}.webm`;
        const { data } = await supabase.storage.from('audios-recorridos').upload(fileName, blob);
        if (data) {
          const { data: { publicUrl } } = supabase.storage.from('audios-recorridos').getPublicUrl(fileName);
          setAudioUrl(publicUrl);
        }
        setSubiendoArchivo(false);
      };
      mediaRecorder.current.start();
      setGrabando(true);
    } else {
      mediaRecorder.current?.stop();
      setGrabando(false);
    }
  };

  const enviarReporte = async (esEmergencia = false) => {
    if (!puntoNombre && !esEmergencia) return alert("Debe escanear el QR del punto.");
    setLoading(true);
    
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { error } = await supabase.from('recorridos').insert([{
        punto_nombre: esEmergencia ? "ALERTA DE PÁNICO" : puntoNombre,
        novedad: esEmergencia ? "EMERGENCIA ACTIVADA POR USUARIO" : novedad,
        servicio: perfil?.servicio || 'GENERAL',
        fotos: fotoUrl ? [fotoUrl] : [],
        audio_url: audioUrl,
        es_emergencia: esEmergencia,
        ubicacion: { lat: pos.coords.latitude, lng: pos.coords.longitude }
      }]);

      if (error) alert("Error: " + error.message);
      else setEnviado(true);
      setLoading(false);
    }, () => {
      alert("GPS obligatorio para validar posición.");
      setLoading(false);
    }, { enableHighAccuracy: true });
  };

  if (enviado) return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 text-center">
      <CheckCircle size={80} className="text-green-500 mb-4 animate-bounce" />
      <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Reporte Enviado</h1>
      <button onClick={() => window.location.reload()} className="mt-10 bg-blue-600 text-white px-12 py-5 rounded-[2rem] font-black uppercase shadow-xl shadow-blue-900/40">Nueva Ronda</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-5 pb-24 font-sans">
      <header className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-blue-500" size={28} />
          <h1 className="font-black text-xl italic tracking-tighter">RILUZ <span className="text-blue-500">PRO</span></h1>
        </div>
        <button 
          onClick={() => enviarReporte(true)}
          className="bg-red-600 p-3 rounded-2xl animate-pulse shadow-lg shadow-red-900/50 active:scale-90 transition-all"
        >
          <AlertTriangle size={24} />
        </button>
      </header>

      <div id="reader" className="overflow-hidden rounded-[2.5rem] bg-slate-900 mb-6 border-2 border-dashed border-slate-700 aspect-square"></div>

      <div className="space-y-4 max-w-lg mx-auto">
        <div className="relative">
          <input 
            type="text" placeholder="ESCANEE QR PARA ACTIVAR" 
            value={puntoNombre} readOnly
            className="w-full bg-slate-900/80 p-5 rounded-2xl font-black text-blue-400 border-2 border-blue-500/20 text-center uppercase pointer-events-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className={`flex flex-col items-center justify-center p-6 rounded-[2.5rem] border-2 transition-all cursor-pointer ${fotoUrl ? 'bg-green-500/10 border-green-500 text-green-500' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
            <Camera size={30} />
            <span className="text-[10px] mt-2 font-black uppercase">{fotoUrl ? "FOTO LISTA" : "FOTO"}</span>
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={capturarFoto} />
          </label>

          <button 
            type="button" onClick={manejarGrabacion}
            className={`flex flex-col items-center justify-center p-6 rounded-[2.5rem] border-2 transition-all ${grabando ? 'bg-red-600 border-red-400 animate-pulse text-white' : audioUrl ? 'bg-green-500/10 border-green-500 text-green-500' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
          >
            {grabando ? <Square fill="white" size={24} /> : <Mic size={30} />}
            <span className="text-[10px] mt-2 font-black uppercase">{grabando ? "GRABANDO" : audioUrl ? "AUDIO LISTO" : "AUDIO"}</span>
          </button>
        </div>

        <textarea 
          placeholder="OBSERVACIONES DE LA RONDA..." 
          className="w-full bg-slate-900/50 p-6 rounded-[2.5rem] h-28 border border-slate-800 text-sm font-bold focus:border-blue-500 transition-all outline-none"
          onChange={(e) => setNovedad(e.target.value)}
        />

        <button 
          onClick={() => enviarReporte(false)} 
          disabled={loading || subiendoArchivo || !puntoNombre}
          className="w-full bg-blue-600 h-20 rounded-[2.5rem] font-black text-xl shadow-2xl shadow-blue-900/40 flex items-center justify-center gap-3 disabled:bg-slate-800 disabled:text-slate-600"
        >
          {loading ? <Loader2 className="animate-spin" /> : "FINALIZAR RUTA"}
        </button>
      </div>
    </div>
  );
}