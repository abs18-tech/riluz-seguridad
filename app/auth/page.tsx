"use client";
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, User, ArrowRight } from 'lucide-react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const manejarAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const { data: perfil } = await supabase.from('perfiles').select('rol').eq('id', data.user.id).single();
        if (perfil?.rol === 'admin') router.push('/admin');
        else router.push('/dashboard');
      } else {
        const { data, error } = await supabase.auth.signUp({ 
          email, password, options: { data: { nombre_completo: nombre } }
        });
        if (error) throw error;
        if (data.user) {
          await supabase.from('perfiles').insert([{
            id: data.user.id,
            nombre_completo: nombre,
            email: email,
            rol: 'operador'
          }]);
          alert("🛡️ RILUZ: Revisa tu correo para confirmar.");
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-3 rounded-2xl mb-4 shadow-lg shadow-blue-200">
            <ShieldCheck size={40} className="text-white" />
          </div>
          <h2 className="text-3xl font-black tracking-tighter text-gray-900 uppercase">Riluz Seguridad</h2>
        </div>
        <form onSubmit={manejarAuth} className="space-y-4">
          {!isLogin && (
            <input type="text" placeholder="Nombre Completo" required className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 outline-none focus:border-blue-600 text-gray-800" onChange={(e) => setNombre(e.target.value)} />
          )}
          <input type="email" placeholder="Correo" required className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 outline-none focus:border-blue-600 text-gray-800" onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Contraseña" required className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 outline-none focus:border-blue-600 text-gray-800" onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white h-16 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all">
            {loading ? "PROCESANDO..." : (isLogin ? "ENTRAR" : "REGISTRARSE")}
          </button>
        </form>
        <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-6 text-sm font-bold text-gray-400 hover:text-blue-600">
          {isLogin ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Login"}
        </button>
      </div>
    </div>
  );
}