
import React, { useState } from 'react';
import { db, User } from '../services/db';
import { Book, User as UserIcon, Lock, Sparkles, Loader2, UserPlus, ArrowLeft } from 'lucide-react';

interface SignUpPageProps {
  onSignUp: (user: User) => void;
  onSwitchToLogin: () => void;
  theme: 'light' | 'dark';
}

const SignUpPage: React.FC<SignUpPageProps> = ({ onSignUp, onSwitchToLogin, theme }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || !name) return;

    setIsLoading(true);
    setError(null);

    try {
      const existing = await db.getUser(username);
      if (existing) {
        setError("Username already taken locally.");
      } else {
        const newUser: User = {
          username,
          password,
          name,
          createdAt: Date.now()
        };
        await db.registerUser(newUser);
        onSignUp(newUser);
      }
    } catch (err) {
      setError("An error occurred during registration.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 relative z-10">
      <div className="w-full max-w-md bg-white/20 dark:bg-slate-900/60 backdrop-blur-3xl border border-white/20 dark:border-white/10 rounded-[3rem] p-8 md:p-12 shadow-2xl space-y-8 animate-fade-in-up">
        
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white mx-auto shadow-xl shadow-indigo-900/20">
            <UserPlus className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">Join Ravi</h1>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-[0.4em] mt-1">Create Local Profile</p>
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
              <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/40 dark:bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 dark:text-white font-bold text-sm transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/40 dark:bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 dark:text-white font-bold text-sm transition-all"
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
                className="w-full pl-12 pr-4 py-4 bg-white/40 dark:bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 dark:text-white font-bold text-sm transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><UserPlus className="w-4 h-4" /> Register</>}
          </button>
        </form>

        <div className="pt-4 text-center">
          <button 
            onClick={onSwitchToLogin}
            className="flex items-center gap-2 mx-auto text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" /> Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
