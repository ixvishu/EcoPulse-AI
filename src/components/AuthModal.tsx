'use client';

import React, { useState } from 'react';
import { X, Mail, Lock, User, KeyRound, CheckCircle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: any) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Simulate backend communication
    setTimeout(() => {
      setLoading(false);
      if (mode === 'login') {
        if (!email || !password) {
          setMessage({ type: 'error', text: 'Please fill in all fields.' });
          return;
        }
        // Successful login mock
        const mockUser = {
          id: 'mock-user-123',
          email: email,
          full_name: email.split('@')[0].toUpperCase(),
          avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
          points: 450,
          streak: 5,
          badges: ['leaf-pioneer', 'plastic-warrior'],
        };
        localStorage.setItem('ecopulse_current_user', JSON.stringify(mockUser));
        onLoginSuccess(mockUser);
        onClose();
      } else if (mode === 'register') {
        if (!email || !password || !name) {
          setMessage({ type: 'error', text: 'Please fill in all fields.' });
          return;
        }
        setMessage({ type: 'success', text: 'Registration successful! Verification email sent.' });
        // Auto sign-in after register
        const mockUser = {
          id: 'mock-user-' + Math.random().toString(36).substr(2, 5),
          email: email,
          full_name: name,
          avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
          points: 100, // starting bonus
          streak: 0,
          badges: ['leaf-pioneer'],
        };
        localStorage.setItem('ecopulse_current_user', JSON.stringify(mockUser));
        onLoginSuccess(mockUser);
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        // forgot
        if (!email) {
          setMessage({ type: 'error', text: 'Please enter your email.' });
          return;
        }
        setMessage({ type: 'success', text: 'Password reset link sent to ' + email });
      }
    }, 1200);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const mockUser = {
        id: 'google-user-999',
        email: 'google.eco@gmail.com',
        full_name: 'Google Ecologist',
        avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=200',
        points: 250,
        streak: 3,
        badges: ['leaf-pioneer'],
      };
      localStorage.setItem('ecopulse_current_user', JSON.stringify(mockUser));
      onLoginSuccess(mockUser);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-md">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative w-full max-w-md glass-panel p-8 rounded-3xl shadow-2xl border border-emerald-500/25 overflow-hidden animate-in fade-in zoom-in duration-300"
      >
        
        {/* Glow Element */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-emerald-500/20 rounded-full blur-2xl" />

        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 text-emerald-400/60 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-full transition-all"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Heading */}
        <div className="text-center mb-6">
          <h3 id="auth-modal-title" className="font-outfit font-bold text-2xl text-emerald-100">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Join the Eco Movement'}
            {mode === 'forgot' && 'Reset Password'}
          </h3>
          <p className="text-sm text-emerald-300/70 mt-1">
            {mode === 'login' && 'Sign in to access your dashboard & AI coach'}
            {mode === 'register' && 'Start calculating and lowering your footprint'}
            {mode === 'forgot' && 'Enter your email to receive a recovery link'}
          </p>
        </div>

        {/* Message Banner */}
        {message && (
          <div
            className={`p-3.5 mb-5 rounded-xl border flex items-start gap-2.5 text-sm ${
              message.type === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/15 border-red-500/30 text-red-300'
            }`}
          >
            {message.type === 'success' && <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-full-name" className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-emerald-400/50" />
                <input
                  id="auth-full-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none pl-11 pr-4 py-2.5 rounded-xl text-emerald-100 transition-all text-sm"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email-address" className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-emerald-400/50" />
              <input
                id="auth-email-address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none pl-11 pr-4 py-2.5 rounded-xl text-emerald-100 transition-all text-sm"
                required
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-emerald-400/50" />
                <input
                  id="auth-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none pl-11 pr-4 py-2.5 rounded-xl text-emerald-100 transition-all text-sm"
                  required
                />
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs text-emerald-400 hover:text-emerald-300 transition-all"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold rounded-xl shadow-lg border border-emerald-400/20 active:scale-95 transition-all text-sm disabled:opacity-50"
          >
            {loading ? 'Processing...' : (
              mode === 'login' ? 'Sign In' :
              mode === 'register' ? 'Sign Up' : 'Send Recovery Link'
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="my-5 flex items-center justify-between text-xs text-emerald-300/40 uppercase tracking-wider">
          <div className="h-[1px] bg-emerald-500/10 w-full" />
          <span className="px-3">or</span>
          <div className="h-[1px] bg-emerald-500/10 w-full" />
        </div>

        {/* Social Buttons */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-2.5 bg-emerald-950/30 hover:bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-sm font-semibold text-emerald-200 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          {/* Simple Google SVG Icon */}
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.287 4.114-3.555 0-6.435-2.88-6.435-6.435s2.88-6.435 6.435-6.435c1.61 0 3.076.59 4.214 1.564l3.155-3.155C18.665 1.7 15.65 0 12.24 0 5.58 0 0 5.58 0 12.24S5.58 24.48 12.24 24.48c6.62 0 11.76-4.66 11.76-11.76 0-.715-.07-1.4-.2-2.065l-11.56.03z"
            />
          </svg>
          Continue with Google
        </button>

        {/* Bottom Toggler */}
        <div className="text-center mt-6 text-xs text-emerald-300/60">
          {mode === 'login' && (
            <>
              New to EcoPulse?{' '}
              <button onClick={() => setMode('register')} className="text-emerald-400 font-bold hover:underline">
                Create an Account
              </button>
            </>
          )}
          {mode === 'register' && (
            <>
              Already have an account?{' '}
              <button onClick={() => setMode('login')} className="text-emerald-400 font-bold hover:underline">
                Sign In
              </button>
            </>
          )}
          {mode === 'forgot' && (
            <button onClick={() => setMode('login')} className="text-emerald-400 font-bold hover:underline">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
