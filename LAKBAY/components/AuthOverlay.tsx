import React, { useState } from 'react';
import { UserRole, User } from '../types';

interface AuthOverlayProps {
  onLogin: (user: User) => void;
  onContinueAsGuest: () => void;
}

const AuthOverlay: React.FC<AuthOverlayProps> = ({ onLogin, onContinueAsGuest }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLoginView && !name)) return;

    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      onLogin({
        id: Math.random().toString(36).substr(2, 9),
        name: isLoginView ? (email.split('@')[0] || 'User') : name,
        email: email,
        role: UserRole.USER,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
      });
      setIsLoading(false);
    }, 1000);
  };

  const mockSocialLogin = (provider: string) => {
    onLogin({
      id: Math.random().toString(36).substr(2, 9),
      name: 'Social User',
      email: `social@${provider}.com`,
      role: UserRole.USER,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${provider}`
    });
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-500" />
      
      <div className="relative bg-white w-full max-w-sm rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-500 cubic-bezier(0.16, 1, 0.3, 1)">
        <div className="p-8 space-y-6">
          <div className="text-center space-y-1">
            <div className="w-14 h-14 bg-blue-600 text-white rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-blue-200 rotate-6 mb-4">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
              </svg>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {isLoginView ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-slate-500 text-xs font-medium">
              {isLoginView ? 'Sign in to your account to continue.' : 'Join Rizal’s premier travel community.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {!isLoginView && (
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan Dela Cruz"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="juan@example.ph"
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-slate-800 transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
              ) : (
                isLoginView ? 'Sign In' : 'Sign Up'
              )}
            </button>
          </form>

          <div className="space-y-3">
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-slate-100"></div>
              <span className="flex-shrink mx-4 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Or use social</span>
              <div className="flex-grow border-t border-slate-100"></div>
            </div>

            <button 
              onClick={() => mockSocialLogin('google')}
              className="w-full flex items-center justify-center gap-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 py-3 rounded-2xl transition-all active:scale-[0.98]"
            >
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-4 h-4" alt="Google" />
              <span className="text-xs font-bold text-slate-700">Continue with Google</span>
            </button>

            <div className="text-center pt-2">
              <button 
                onClick={() => setIsLoginView(!isLoginView)}
                className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors"
              >
                {isLoginView ? "Don't have an account? Create one" : "Already have an account? Sign In"}
              </button>
            </div>

            <button 
              onClick={onContinueAsGuest}
              className="w-full text-center text-blue-600 text-xs font-black hover:underline underline-offset-4 mt-2"
            >
              Continue as Guest
            </button>
          </div>

          <p className="text-center text-[10px] text-slate-400 font-bold px-4 leading-relaxed">
            By continuing, you agree to our <span className="text-slate-600">Terms of Service</span> and <span className="text-slate-600">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthOverlay;