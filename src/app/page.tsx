'use client';

import React, { useState, useEffect } from 'react';
import { Leaf, Award, MapPin, Send, AlertCircle, Heart, CheckCircle2, ChevronDown, Compass, User, RefreshCw, X, HelpCircle, Sparkles, Mail, Lock, LogOut } from 'lucide-react';
import Navbar from '@/components/Navbar';
import NatureCanvas from '@/components/NatureCanvas';
import AuthModal from '@/components/AuthModal';
import GlobeVisualization from '@/components/GlobeVisualization';
import Calculator from '@/components/Calculator';
import AICoach from '@/components/AICoach';
import ReceiptAnalyzer from '@/components/ReceiptAnalyzer';
import CarbonSimulator from '@/components/CarbonSimulator';
import Challenges from '@/components/Challenges';
import Community from '@/components/Community';
import Marketplace from '@/components/Marketplace';
import Dashboard from '@/components/Dashboard';
import AdminPanel from '@/components/AdminPanel';
import Offsets from '@/components/Offsets';
import { mockDB } from '@/lib/supabase';

export default function EcoPulseApp() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeSection, setActiveSection] = useState('dashboard'); // Default tab to Dashboard once logged in
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Intro login state
  const [introMode, setIntroMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [introEmail, setIntroEmail] = useState('');
  const [introPassword, setIntroPassword] = useState('');
  const [introName, setIntroName] = useState('');
  const [introLoading, setIntroLoading] = useState(false);
  const [introMessage, setIntroMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Notification states
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  // Carbon record states for Recharts
  const [carbonRecords, setCarbonRecords] = useState<any[]>([]);

  // Planet Health Counter
  const [planetCounter, setPlanetCounter] = useState(14829380);

  // Contact Form States
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSent, setContactSent] = useState(false);

  // Load state on mount
  useEffect(() => {
    // Load local theme
    const savedTheme = localStorage.getItem('ecopulse_theme') as 'dark' | 'light';
    if (savedTheme) setTheme(savedTheme);

    // Load user auth state (no auto-login, if null they must sign in)
    const savedUser = localStorage.getItem('ecopulse_current_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);

    // Load database parameters
    setNotifications(mockDB.getNotifications());
    setCarbonRecords(mockDB.getCarbonData());

    // Planet Counter tick animation
    const interval = setInterval(() => {
      setPlanetCounter(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('ecopulse_theme', nextTheme);
    document.body.className = nextTheme === 'light' ? 'light-theme' : '';
  };

  const handleLogout = () => {
    localStorage.removeItem('ecopulse_current_user');
    setUser(null);
    setActiveSection('dashboard');
  };

  const handleDataAdded = () => {
    setCarbonRecords(mockDB.getCarbonData());
  };

  const handleChallengeCompleted = () => {
    // Reload user (points/streaks updated)
    const saved = localStorage.getItem('ecopulse_current_user');
    if (saved) {
      setUser(JSON.parse(saved));
    }
    setNotifications(mockDB.getNotifications());
  };

  const handleRedeemPoints = (points: number) => {
    const updated = { ...user, points: Math.max(0, user.points - points) };
    setUser(updated);
    localStorage.setItem('ecopulse_current_user', JSON.stringify(updated));
    setNotifications(mockDB.getNotifications());
  };

  const handleUpdateUserPoints = (points: number) => {
    const updated = { ...user, points: user.points + points };
    setUser(updated);
    localStorage.setItem('ecopulse_current_user', JSON.stringify(updated));
    setNotifications(mockDB.getNotifications());
  };

  const handleMarkNotifRead = () => {
    mockDB.markNotificationsRead();
    setNotifications(mockDB.getNotifications());
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) return;
    
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMsg('');
    setTimeout(() => {
      setContactSent(false);
    }, 4000);
  };

  // Handle intro form submissions
  const handleIntroAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIntroLoading(true);
    setIntroMessage(null);

    setTimeout(() => {
      setIntroLoading(false);
      if (introMode === 'login') {
        if (!introEmail || !introPassword) {
          setIntroMessage({ type: 'error', text: 'Please fill in all fields.' });
          return;
        }
        const mockUser = {
          id: 'mock-user-123',
          email: introEmail,
          full_name: introEmail.split('@')[0].toUpperCase(),
          avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
          points: 450,
          streak: 5,
          badges: ['leaf-pioneer', 'plastic-warrior'],
        };
        localStorage.setItem('ecopulse_current_user', JSON.stringify(mockUser));
        setUser(mockUser);
      } else if (introMode === 'register') {
        if (!introEmail || !introPassword || !introName) {
          setIntroMessage({ type: 'error', text: 'Please fill in all fields.' });
          return;
        }
        const mockUser = {
          id: 'mock-user-' + Math.random().toString(36).substr(2, 5),
          email: introEmail,
          full_name: introName,
          avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
          points: 100,
          streak: 0,
          badges: ['leaf-pioneer'],
        };
        localStorage.setItem('ecopulse_current_user', JSON.stringify(mockUser));
        setUser(mockUser);
      } else {
        if (!introEmail) {
          setIntroMessage({ type: 'error', text: 'Please enter your email.' });
          return;
        }
        setIntroMessage({ type: 'success', text: 'Password reset link sent to ' + introEmail });
      }
    }, 1200);
  };

  const handleDemoAccess = () => {
    setIntroLoading(true);
    setTimeout(() => {
      setIntroLoading(false);
      const demoUser = mockDB.getUser();
      localStorage.setItem('ecopulse_current_user', JSON.stringify(demoUser));
      setUser(demoUser);
    }, 800);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#040812] text-emerald-400 font-mono">
        LOADING ECOPULSE SYSTEMS...
      </div>
    );
  }

  // --- UNAUTHENTICATED GATEWAY (Intro Page) ---
  if (!user) {
    return (
      <div className="min-h-screen bg-transparent relative selection:bg-emerald-500/30 selection:text-emerald-300 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        {/* Bioluminescent Background Orbs */}
        <div className="glow-orb top-24 left-10" />
        <div className="glow-orb bottom-24 right-10" style={{ animationDelay: '-8s' }} />

        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          
          {/* Left Side: Brand introduction */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-4.5 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20 mb-2">
              <Leaf className="h-4 w-4 text-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">ECOPULSE AI PORTAL</span>
            </div>

            <h1 className="font-outfit font-black text-4xl sm:text-6xl leading-tight tracking-tight bg-gradient-to-r from-[var(--title-from)] to-[var(--title-to)] bg-clip-text text-transparent">
              Understand Your Carbon Footprint. <br />
              <span className="bg-gradient-to-r from-emerald-500 via-green-400 to-teal-400 bg-clip-text text-transparent">
                Build A Greener Future.
              </span>
            </h1>

            <p className="text-foreground/70 text-sm sm:text-base max-w-lg leading-relaxed font-light">
              Track, analyze, and reduce your environmental impact with AI-powered insights, personalized sustainability recommendations, and carbon challenges.
            </p>

            <div className="pt-2 grid grid-cols-2 gap-4 max-w-sm mx-auto lg:mx-0">
              <div className="glass-panel p-4 rounded-xl border border-emerald-500/10">
                <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-wider">Carbon Mitigated</p>
                <p className="text-base sm:text-lg font-extrabold font-outfit text-foreground mt-0.5">
                  {planetCounter.toLocaleString()} <span className="text-[10px] font-normal text-foreground/50">kg</span>
                </p>
              </div>
              <div className="glass-panel p-4 rounded-xl border border-emerald-500/10">
                <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-wider">Grid Rating</p>
                <p className="text-base sm:text-lg font-extrabold font-outfit text-foreground mt-0.5">
                  78.2 <span className="text-[10px] font-normal text-foreground/50">/ 100</span>
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Embedded login / register form card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-emerald-500/20 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="text-center mb-6">
                <h3 className="font-outfit font-extrabold text-xl text-foreground">
                  {introMode === 'login' && 'Sign In'}
                  {introMode === 'register' && 'Create Eco Account'}
                  {introMode === 'forgot' && 'Reset Password'}
                </h3>
                <p className="text-xs text-foreground/60 mt-1">
                  {introMode === 'login' && 'Enter your credentials to unlock dashboard'}
                  {introMode === 'register' && 'Join the sustainability revolution today'}
                  {introMode === 'forgot' && 'Provide account email for recovery'}
                </p>
              </div>

              {introMessage && (
                <div className={`p-3 mb-4 rounded-xl border text-xs flex gap-2 items-center ${
                  introMessage.type === 'success' 
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/15 border-red-500/30 text-red-300'
                }`}>
                  <span>{introMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleIntroAuth} className="space-y-4">
                {introMode === 'register' && (
                  <div>
                    <label htmlFor="intro-name" className="block text-[10px] font-bold text-emerald-500 uppercase tracking-wider mb-1.5">Full Name</label>
                    <input
                      id="intro-name"
                      type="text"
                      placeholder="Jane Doe"
                      value={introName}
                      onChange={(e) => setIntroName(e.target.value)}
                      className="w-full bg-emerald-950/20 border border-emerald-500/25 focus:border-emerald-400 focus:outline-none px-4 py-2.5 rounded-xl text-foreground text-xs transition-all"
                      required
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="intro-email" className="block text-[10px] font-bold text-emerald-500 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    id="intro-email"
                    type="email"
                    placeholder="jane@example.com"
                    value={introEmail}
                    onChange={(e) => setIntroEmail(e.target.value)}
                    className="w-full bg-emerald-950/20 border border-emerald-500/25 focus:border-emerald-400 focus:outline-none px-4 py-2.5 rounded-xl text-foreground text-xs transition-all"
                    required
                  />
                </div>

                {introMode !== 'forgot' && (
                  <div>
                    <label htmlFor="intro-password" className="block text-[10px] font-bold text-emerald-500 uppercase tracking-wider mb-1.5">Password</label>
                    <input
                      id="intro-password"
                      type="password"
                      placeholder="••••••••"
                      value={introPassword}
                      onChange={(e) => setIntroPassword(e.target.value)}
                      className="w-full bg-emerald-950/20 border border-emerald-500/25 focus:border-emerald-400 focus:outline-none px-4 py-2.5 rounded-xl text-foreground text-xs transition-all"
                      required
                    />
                  </div>
                )}

                {introMode === 'login' && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setIntroMode('forgot')}
                      className="text-[10px] text-emerald-500 hover:underline transition-all"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={introLoading}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold rounded-xl shadow-lg border border-emerald-400/20 hover:scale-105 active:scale-95 transition-all text-xs cursor-pointer"
                >
                  {introLoading ? 'Verifying...' : (
                    introMode === 'login' ? 'Sign In' :
                    introMode === 'register' ? 'Sign Up' : 'Send Reset Link'
                  )}
                </button>
              </form>

              {/* Demo Sandbox entry */}
              <div className="my-4 flex items-center justify-between text-[10px] text-foreground/30 uppercase tracking-wider">
                <div className="h-[1px] bg-emerald-500/10 w-full" />
                <span className="px-2">or</span>
                <div className="h-[1px] bg-emerald-500/10 w-full" />
              </div>

              <button
                onClick={handleDemoAccess}
                disabled={introLoading}
                className="w-full py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-xl text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" /> Sandbox Demo Access
              </button>

              <div className="text-center mt-5 text-[10px] text-foreground/60">
                {introMode === 'login' && (
                  <>
                    New to EcoPulse?{' '}
                    <button onClick={() => setIntroMode('register')} className="text-emerald-500 font-bold hover:underline">
                      Create an Account
                    </button>
                  </>
                )}
                {introMode === 'register' && (
                  <>
                    Already have an account?{' '}
                    <button onClick={() => setIntroMode('login')} className="text-emerald-500 font-bold hover:underline">
                      Sign In
                    </button>
                  </>
                )}
                {introMode === 'forgot' && (
                  <button onClick={() => setIntroMode('login')} className="text-emerald-500 font-bold hover:underline">
                    Back to Login
                  </button>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>
    );
  }

  // --- AUTHENTICATED PLATFORM LAYOUT ---
  return (
    <div className="min-h-screen bg-transparent relative selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Bioluminescent Background Orbs */}
      <div className="glow-orb top-24 left-10" />
      <div className="glow-orb top-[80vh] right-10" style={{ animationDelay: '-5s' }} />
      <div className="glow-orb bottom-24 left-[20vw]" style={{ animationDelay: '-12s' }} />

      {/* Floating Glass Navbar */}
      <Navbar
        theme={theme}
        toggleTheme={handleToggleTheme}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        onOpenAuth={() => {}}
        user={user}
        onLogout={handleLogout}
        notificationsCount={notifications.filter(n => !n.is_read).length}
        onOpenNotifications={() => setNotifDrawerOpen(true)}
      />

      {/* Main Single Page Router Shell */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-20 relative z-10 flex-1">
        
        {/* Home Section (Now acts as standard product features overview) */}
        {activeSection === 'home' && (
          <div className="space-y-12">
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                ECOPULSE AI MODULES
              </span>
              <h2 className="font-outfit font-black text-3xl sm:text-5xl text-foreground">Interactive Core Tools</h2>
              <p className="text-xs text-foreground/60 font-light leading-relaxed">
                EcoPulse integrates cutting edge data analytics, 3D visualizations, and voice-activated AI assistants to help individuals log footprint scores and claim rewards.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <GlobeVisualization />
              <CarbonSimulator />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-emerald-950/10 border border-emerald-500/10 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
              <div className="space-y-4">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  AI OCR SCANNER
                </span>
                <h3 className="font-outfit font-bold text-2xl text-foreground">Scan Receipts & Groceries</h3>
                <p className="text-xs text-foreground/60 leading-relaxed font-light">
                  Simply snap a photo of your weekly supermarket receipt or utilities statement. Our high-fidelity OCR engine parses line items to identify carbon-heavy products and suggests green alternative swaps.
                </p>
              </div>
              <ReceiptAnalyzer />
            </div>
          </div>
        )}

        {/* Dashboards Tab */}
        {activeSection === 'dashboard' && (
          <div className="space-y-6">
            <div className="mb-2">
              <h2 className="font-outfit font-bold text-2xl text-foreground">Eco Analytics Dashboard</h2>
              <p className="text-xs text-foreground/60 mt-0.5">Manage goals, audit carbon records, and track weekly AI reports.</p>
            </div>

            <Dashboard
              carbonRecords={carbonRecords}
              user={user}
              updateUserPoints={handleUpdateUserPoints}
            />
          </div>
        )}

        {/* Survey/Calculator Tab */}
        {activeSection === 'calculator' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="font-outfit font-extrabold text-3xl text-foreground">Calculate Footprint</h2>
              <p className="text-xs text-foreground/60 mt-1 max-w-md mx-auto">
                Fill in the 5-step carbon survey to calculate your annual footprint score and earn Eco Credits.
              </p>
            </div>

            <Calculator
              onDataAdded={handleDataAdded}
              user={user}
              updateUserPoints={handleUpdateUserPoints}
            />
          </div>
        )}

        {/* Offsets Tab */}
        {activeSection === 'offsets' && (
          <div className="space-y-6">
            <div className="mb-2">
              <h2 className="font-outfit font-bold text-2xl text-foreground">Carbon Offset Registry</h2>
              <p className="text-xs text-foreground/60 mt-0.5">Retire carbon footprint liabilities and earn authenticated certificates.</p>
            </div>

            <Offsets
              user={user}
              onOffsetComplete={() => {
                const saved = localStorage.getItem('ecopulse_current_user');
                if (saved) {
                  setUser(JSON.parse(saved));
                }
              }}
              carbonRecords={carbonRecords}
            />
          </div>
        )}

        {/* AI Coach Assistant Tab */}
        {activeSection === 'aicoach' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="font-outfit font-extrabold text-3xl text-foreground">AI Carbon Coach</h2>
              <p className="text-xs text-foreground/60 mt-1 max-w-md mx-auto">
                Ask EcoPulse AI sustainability questions, ask for a composting guide, or request a custom roadmap.
              </p>
            </div>

            <AICoach />
          </div>
        )}

        {/* Challenges Tab */}
        {activeSection === 'challenges' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-outfit font-bold text-2xl text-foreground">Daily Eco Challenges</h2>
              <p className="text-xs text-foreground/60 mt-0.5">Earn points and unlock badges by sorting waste, walks, and diet actions.</p>
            </div>

            <Challenges user={user} onChallengeCompleted={handleChallengeCompleted} />
          </div>
        )}

        {/* Community Tab */}
        {activeSection === 'community' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="font-outfit font-extrabold text-3xl text-foreground">EcoPulse Network</h2>
              <p className="text-xs text-foreground/60 mt-1 max-w-sm mx-auto">
                Join carbon reduction squads, read green tips from friends, and check global ranks.
              </p>
            </div>

            <Community user={user} updateUserPoints={handleUpdateUserPoints} />
          </div>
        )}

        {/* Green Marketplace Tab */}
        {activeSection === 'marketplace' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-outfit font-bold text-2xl text-foreground">Sustainable Marketplace</h2>
              <p className="text-xs text-foreground/60 mt-0.5">Redeem credits for Smart Solar Chargers, Bamboo Bottles, and organic cases.</p>
            </div>

            <Marketplace user={user} onRedeemPoints={handleRedeemPoints} />
          </div>
        )}

        {/* Contact Form Section */}
        {activeSection === 'contact' && (
          <div className="max-w-xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="font-outfit font-extrabold text-3xl text-foreground">Contact EcoPulse Team</h2>
              <p className="text-xs text-foreground/60 mt-1">
                Have questions about municipal carbon programs, API integrations, or enterprise settings? Drop us a message.
              </p>
            </div>

            <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15">
              {contactSent ? (
                <div className="text-center py-12 space-y-3">
                  <div className="inline-flex p-3 bg-emerald-500/20 rounded-full text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="h-8 w-8 animate-bounce" />
                  </div>
                  <h4 className="font-outfit font-bold text-lg text-foreground">Message Dispatched!</h4>
                  <p className="text-xs text-foreground/60 max-w-xs mx-auto">
                    Thanks for reaching out! One of our sustainability specialists will reply to your inbox shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1.5">Your Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full bg-emerald-950/45 border border-emerald-500/20 focus:outline-none px-4 py-2.5 rounded-xl text-foreground text-xs transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1.5">Email Address</label>
                    <input
                      id="contact-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full bg-emerald-950/45 border border-emerald-500/20 focus:outline-none px-4 py-2.5 rounded-xl text-foreground text-xs transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1.5">Message / Inquiry</label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder="Explain how EcoPulse can support your local climate actions..."
                      className="w-full bg-emerald-950/45 border border-emerald-500/20 focus:outline-none px-4 py-2.5 rounded-xl text-foreground text-xs transition-all resize-none"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold rounded-xl shadow-lg border border-emerald-400/20 hover:scale-[1.01] active:scale-95 transition-all text-xs cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Admin Panel Toggle */}
      <div className="fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setActiveSection(activeSection === 'admin' ? 'dashboard' : 'admin')}
          className="p-3 bg-gradient-to-r from-red-500/80 to-rose-600/80 hover:from-red-400 hover:to-rose-500 text-white rounded-2xl shadow-xl border border-red-500/30 hover:scale-105 active:scale-95 transition-all"
          title="Open Admin Panel"
        >
          {activeSection === 'admin' ? 'Close Admin' : 'Admin Hub'}
        </button>
      </div>

      {activeSection === 'admin' && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-30 animate-in fade-in zoom-in duration-300">
          <div className="text-center mb-6">
            <h2 className="font-outfit font-extrabold text-3xl text-rose-400">Admin Control Deck</h2>
            <p className="text-xs text-rose-300/60 mt-1">Audit active tasks, edit categories and carbon constants.</p>
          </div>
          <AdminPanel />
        </div>
      )}

      {/* Slide-out Notifications Panel Drawer */}
      {notifDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setNotifDrawerOpen(false)} />
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md glass-panel border-l border-emerald-500/20 shadow-2xl p-6 flex flex-col h-full justify-between">
              
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-emerald-500/10">
                  <h4 className="font-outfit font-bold text-lg text-foreground flex items-center gap-1.5">
                    Recent System Actions
                  </h4>
                  <button
                    onClick={() => setNotifDrawerOpen(false)}
                    aria-label="Close notifications drawer"
                    className="p-1 text-foreground/40 hover:text-foreground hover:bg-emerald-500/10 rounded-full transition-all"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-3 overflow-y-auto max-h-[75vh]">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        n.is_read
                          ? 'bg-emerald-950/25 border-emerald-500/5 opacity-60'
                          : 'bg-emerald-500/10 border-emerald-500/20 shadow-md shadow-emerald-500/5'
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs font-semibold text-foreground">
                        <span>{n.title}</span>
                        <span className="text-[8px] text-foreground/50">{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-[11px] text-foreground/60 mt-1 leading-relaxed">{n.message}</p>
                    </div>
                  ))}

                  {notifications.length === 0 && (
                    <div className="text-center py-12 text-foreground/40 text-xs">
                      No notifications logged.
                    </div>
                  )}
                </div>
              </div>

              {/* Drawer footer actions */}
              <div className="pt-4 border-t border-emerald-500/10 flex gap-3">
                <button
                  onClick={handleMarkNotifRead}
                  className="flex-1 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/30 text-emerald-500 rounded-xl text-xs font-bold transition-all"
                >
                  Mark All As Read
                </button>
                
                <button
                  onClick={() => setNotifDrawerOpen(false)}
                  className="flex-1 py-2.5 bg-emerald-950/45 hover:bg-emerald-500/10 border border-emerald-500/25 text-foreground rounded-xl text-xs font-bold transition-all"
                >
                  Close Drawer
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Footer copyright */}
      <footer className="border-t border-emerald-500/10 bg-emerald-950/20 py-8 relative z-10">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-emerald-400/40 space-y-2">
          <p>© 2026 EcoPulse AI. All Rights Reserved. Empowering local actions for global reforestation.</p>
          <div className="flex justify-center gap-4 text-[10px] text-emerald-400/30 font-mono">
            <span>CLIENT BUILD: v1.2.0</span>
            <span>•</span>
            <span>DB SCHEMAS: SUPABASE ACTIVE</span>
            <span>•</span>
            <span>OCR: ACTIVE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
