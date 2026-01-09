
import React, { useState } from 'react';
import { db, User } from '../services/db';
import { Book, User as UserIcon, Lock, ArrowRight, Sparkles, Loader2 } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: User) => void;
  onSwitchToSignUp: () => void;
  theme: 'light' | 'dark';
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onSwitchToSignUp, theme }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setIsLoading(true);
    setError(null);

    try {
      const user = await db.getUser(username);
      if (user && user.password === password) {
        onLogin(user);
      } else {
        setError("Invalid username or password. Use demo/demo for test.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoMode = async () => {
    setIsLoading(true);
    try {
      let demoUser = await db.getUser('demo');
      if (!demoUser) {
        demoUser = {
          username: 'demo',
          password: 'demo',
          name: 'Demo Student',
          createdAt: Date.now()
        };
        await db.registerUser(demoUser);
      }
      onLogin(demoUser);
    } catch (err) {
      setError("Failed to initialize demo mode.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 relative z-10">
      <div className="w-full max-w-md bg-white/20 dark:bg-slate-900/60 backdrop-blur-3xl border border-white/20 dark:border-white/10 rounded-[3rem] p-8 md:p-12 shadow-2xl space-y-8 animate-fade-in-up">
        
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-emerald-600 rounded-[2rem] flex items-center justify-center text-white mx-auto shadow-xl shadow-emerald-900/20">
            <Book className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">Ravi Studio</h1>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-[0.4em] mt-1">Intelligence for Excellence</p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-[11px] font-bold text-rose-500 text-center animate-in shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/40 dark:bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 dark:text-white font-bold text-sm transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/40 dark:bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 dark:text-white font-bold text-sm transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ArrowRight className="w-4 h-4" /> Sign In</>}
          </button>
        </form>

        <div className="space-y-4 pt-4">
          <button 
            onClick={handleDemoMode}
            className="w-full py-4 bg-slate-900 dark:bg-white/5 border border-white/10 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-black transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Try Demo Account
          </button>
          
          <div className="text-center">
            <button 
              onClick={onSwitchToSignUp}
              className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest hover:text-emerald-500 transition-colors"
            >
              No account? <span className="text-emerald-600 underline">Register locally</span>
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 text-center">
           <p className="font-amiri text-2xl opacity-20 dark:opacity-40">ربيع العالم</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
