'use client';

import React, { useState } from 'react';
import { Leaf, Sun, Moon, Bell, User, LogOut } from 'lucide-react';

interface NavbarProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  activeSection: string;
  setActiveSection: (sec: string) => void;
  onOpenAuth: () => void;
  user: any;
  onLogout: () => void;
  notificationsCount: number;
  onOpenNotifications: () => void;
}

export default function Navbar({
  theme,
  toggleTheme,
  activeSection,
  setActiveSection,
  onOpenAuth,
  user,
  onLogout,
  notificationsCount,
  onOpenNotifications
}: NavbarProps) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const menuItems = [
    { id: 'home', label: 'Home' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'calculator', label: 'Calculator' },
    { id: 'offsets', label: 'Offsets' },
    { id: 'aicoach', label: 'AI Coach' },
    { id: 'challenges', label: 'Challenges' },
    { id: 'community', label: 'Community' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'contact', label: 'Contact' }
  ];

  return (
    <div className="fixed top-5 left-0 right-0 z-40 px-4 sm:px-6 max-w-7xl mx-auto flex justify-center">
      <nav className="nav-pill w-full py-2.5 px-6 flex items-center justify-between transition-all duration-300">
        
        {/* Brand Logo */}
        <button
          onClick={() => setActiveSection('home')}
          aria-label="EcoPulse AI Home"
          className="flex items-center gap-2 cursor-pointer group shrink-0 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 rounded-xl"
        >
          <div className="p-1.5 bg-emerald-500/20 rounded-lg border border-emerald-500/30 group-hover:scale-105 transition-all">
            <Leaf className="h-5 w-5 text-emerald-500 fill-emerald-500/20" />
          </div>
          <span className="font-outfit font-extrabold text-lg tracking-tight bg-gradient-to-r from-emerald-500 to-green-400 bg-clip-text text-transparent">
            EcoPulse<span className="text-foreground font-light text-base ml-0.5">AI</span>
          </span>
        </button>

        {/* Floating Menu links */}
        <div className="hidden lg:flex items-center gap-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              aria-label={`Navigate to ${item.label}`}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 ${
                activeSection === item.id
                  ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 shadow-sm font-bold'
                  : 'text-foreground/70 hover:text-emerald-500 hover:bg-emerald-500/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right side items */}
        <div className="flex items-center gap-2.5 shrink-0">
          
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme mode"
            className="p-2 rounded-full hover:bg-emerald-500/10 text-foreground/80 hover:text-emerald-500 hover:scale-105 transition-all"
            title="Toggle theme mode"
          >
            {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            aria-label="View alert dashboard notifications"
            className="p-2 rounded-full hover:bg-emerald-500/10 text-foreground/80 hover:text-emerald-500 hover:scale-105 transition-all relative"
            title="View alert dashboard"
          >
            <Bell className="h-4.5 w-4.5" />
            {notificationsCount > 0 && (
              <span className="absolute top-1 right-1 bg-emerald-500 h-2 w-2 rounded-full animate-pulse" />
            )}
          </button>

          {/* User profiles */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                aria-label="Open user profile menu"
                aria-expanded={profileDropdownOpen}
                className="flex items-center gap-2 p-0.5 pr-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 hover:border-emerald-500/40 transition-all cursor-pointer"
              >
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="h-7 w-7 rounded-full object-cover border border-emerald-500/30"
                />
                <span className="hidden sm:inline text-[10px] font-bold text-foreground">
                  {user.full_name.split(' ')[0]}
                </span>
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl glass-panel shadow-2xl p-2.5 z-50 border border-emerald-500/25">
                  <div className="px-2.5 py-2 border-b border-emerald-500/10 mb-1">
                    <p className="text-xs font-bold text-foreground">{user.full_name}</p>
                    <p className="text-[10px] text-foreground/50 truncate mt-0.5">{user.email}</p>
                    <div className="mt-2 text-[9px] font-bold uppercase tracking-wider text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20 inline-block">
                      {user.points} Credits
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      setActiveSection('dashboard');
                    }}
                    aria-label="Go to My Dashboard"
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-foreground/80 hover:bg-emerald-500/10 hover:text-emerald-500 rounded-lg transition-all text-left"
                  >
                    My Dashboard
                  </button>

                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      onLogout();
                    }}
                    aria-label="Sign out of your account"
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-rose-500 hover:bg-rose-500/10 hover:text-rose-300 rounded-lg transition-all text-left"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              aria-label="Sign in to your account"
              className="px-4.5 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 rounded-full shadow-lg border border-emerald-400/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              Sign In
            </button>
          )}

        </div>
      </nav>

      {/* Mobile view subheader */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-40 bg-emerald-950/90 backdrop-blur-lg border border-emerald-500/20 py-2.5 px-4 rounded-2xl flex items-center justify-between shadow-2xl overflow-x-auto gap-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            aria-label={`Navigate to ${item.label} on mobile`}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${
              activeSection === item.id
                ? 'bg-emerald-500/25 text-emerald-500 border border-emerald-500/20'
                : 'text-foreground/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

    </div>
  );
}
