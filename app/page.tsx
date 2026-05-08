"use client";
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-blue-600 p-4 rounded-3xl mb-6 shadow-2xl shadow-blue-500/20">
        <ShieldCheck size={60} className="text-white" />
      </div>
      <h1 className="text-4xl font-black text-white tracking-tighter mb-2">
        RILUZ <span className="text-blue-500">SEGURIDAD</span>
      </h1>
      <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs mb-12">
        Sistemas de Vigilancia Controlada
      </p>
      
      <div className="w-full max-w-xs space-y-4">
        <Link href="/auth" className="block w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-xl active:scale-95 transition-all">
          INGRESAR AL SISTEMA
        </Link>
      </div>
    </div>
  );
}