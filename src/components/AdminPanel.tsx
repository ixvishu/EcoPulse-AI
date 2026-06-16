'use client';

import React, { useState } from 'react';
import { ShieldAlert, Users, Trash, Award, Edit3, Settings, Compass, Sparkles, CheckCircle } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'users' | 'challenges' | 'moderation'>('challenges');
  const [challenges, setChallenges] = useState<any[]>([
    { id: 'ch-1', title: 'Walk or Cycle Instead of Driving', points: 50, category: 'Transportation' },
    { id: 'ch-2', title: 'Adhere to a 100% Meat-Free Day', points: 40, category: 'Food' },
    { id: 'ch-3', title: 'Zero Single-Use Plastics', points: 60, category: 'Waste' },
  ]);

  const [users, setUsers] = useState<any[]>([
    { id: 'mock-user-123', name: 'Eco Champion', email: 'eco.champion@ecopulse.ai', points: 450, role: 'User' },
    { id: 'user-2', name: 'Sarah Greenleaf', email: 'sarah@green.org', points: 620, role: 'Moderator' },
    { id: 'user-3', name: 'David Woods', email: 'david@woods.com', points: 410, role: 'User' },
  ]);

  const [reports, setReports] = useState<any[]>([
    { id: 'rep-1', postAuthor: 'SpammerX', reportReason: 'Spam / Commercial Advertising', postContent: 'Buy organic diet pills here! Use coupon SAVE50.' },
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newPoints, setNewPoints] = useState(50);
  const [newCategory, setNewCategory] = useState('Energy');

  // Multiplier weights
  const [gridFactor, setGridFactor] = useState(0.38); // kg/kWh
  const [gasFactor, setGasFactor] = useState(5.3); // kg/therm
  const [flightFactor, setFlightFactor] = useState(900); // kg/flight

  const handleAddChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newCh = {
      id: 'ch-' + Math.random().toString(36).substr(2, 5),
      title: newTitle,
      points: newPoints,
      category: newCategory,
    };

    setChallenges(prev => [...prev, newCh]);
    setNewTitle('');
    alert(`Challenge "${newTitle}" created successfully under Category "${newCategory}"!`);
  };

  const handleDeleteChallenge = (id: string) => {
    setChallenges(prev => prev.filter(c => c.id !== id));
  };

  const handleDismissReport = (id: string) => {
    setReports(prev => prev.filter(r => r.id !== id));
    alert('Report dismissed.');
  };

  const handleActionReport = (id: string) => {
    setReports(prev => prev.filter(r => r.id !== id));
    alert('Content removed and user warned.');
  };

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15">
      
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-emerald-500/10 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-red-400" />
          <h4 className="font-outfit font-bold text-lg text-emerald-100">EcoPulse Admin Hub</h4>
        </div>

        {/* Tab Selection */}
        <div role="tablist" aria-label="Admin panel sections" className="flex gap-1.5 bg-emerald-950/45 p-1 rounded-xl border border-emerald-500/10">
          <button
            role="tab"
            aria-selected={activeTab === 'challenges'}
            onClick={() => setActiveTab('challenges')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'challenges'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10'
                : 'text-emerald-100/60 hover:text-emerald-300'
            }`}
          >
            Challenges
          </button>
          
          <button
            role="tab"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'users'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10'
                : 'text-emerald-100/60 hover:text-emerald-300'
            }`}
          >
            Users
          </button>

          <button
            role="tab"
            aria-selected={activeTab === 'moderation'}
            onClick={() => setActiveTab('moderation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
              activeTab === 'moderation'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10'
                : 'text-emerald-100/60 hover:text-emerald-300'
            }`}
          >
            Reports
            {reports.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 rounded-full bg-rose-500 text-white font-bold text-[8px] flex items-center justify-center animate-bounce">
                {reports.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'challenges' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* List Active challenges */}
            <div className="bg-emerald-950/30 border border-emerald-500/10 rounded-2xl p-4 space-y-3">
              <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2">Active Challenges Pool</h5>
              
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {challenges.map((c) => (
                  <div key={c.id} className="bg-emerald-950/45 p-3 rounded-xl border border-emerald-500/5 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-emerald-100">{c.title}</p>
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/15 inline-block mt-1">{c.category} // +{c.points} pts</span>
                    </div>
                    <button
                      onClick={() => handleDeleteChallenge(c.id)}
                      aria-label={`Delete challenge: ${c.title}`}
                      className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-all shrink-0"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Create challenge form */}
            <form onSubmit={handleAddChallenge} className="bg-emerald-950/30 border border-emerald-500/10 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
              <div>
                <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2">Deploy New Challenge</h5>
                
                <div className="space-y-3">
                  <div>
                    <label htmlFor="admin-challenge-title" className="block text-[10px] font-bold text-emerald-300/60 uppercase tracking-wide mb-1">Challenge Heading</label>
                    <input
                      id="admin-challenge-title"
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. Turn off HVAC for 4 hours"
                      className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none px-3 py-2 rounded-xl text-emerald-100 text-xs transition-all"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="admin-challenge-points" className="block text-[10px] font-bold text-emerald-300/60 uppercase tracking-wide mb-1">Points Value</label>
                      <input
                        id="admin-challenge-points"
                        type="number"
                        value={newPoints}
                        onChange={(e) => setNewPoints(Number(e.target.value))}
                        className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none px-3 py-2 rounded-xl text-emerald-100 text-xs transition-all"
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="admin-challenge-category" className="block text-[10px] font-bold text-emerald-300/60 uppercase tracking-wide mb-1">Category</label>
                      <select
                        id="admin-challenge-category"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none px-3 py-2 rounded-xl text-emerald-100 text-xs transition-all"
                      >
                        <option value="Transportation">Transport</option>
                        <option value="Energy">Energy</option>
                        <option value="Food">Food</option>
                        <option value="Waste">Waste</option>
                        <option value="Shopping">Shopping</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white rounded-xl shadow-lg border border-emerald-400/20 text-xs font-bold transition-all mt-4 cursor-pointer"
              >
                Publish Challenge
              </button>
            </form>
          </div>

          {/* System Factor Weights adjustments */}
          <div className="bg-emerald-950/30 border border-emerald-500/10 rounded-2xl p-4">
            <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Settings className="h-4.5 w-4.5 text-emerald-400" /> Carbon Offset Conversion Factors (GHG Weights)
            </h5>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label htmlFor="admin-grid-factor" className="block text-[10px] text-emerald-300/60 uppercase font-bold tracking-wide mb-1">Grid Electricity Factor</label>
                <input
                  id="admin-grid-factor"
                  type="number"
                  step="0.01"
                  value={gridFactor}
                  onChange={(e) => setGridFactor(Number(e.target.value))}
                  className="w-full bg-emerald-950/45 border border-emerald-500/20 px-3 py-2 rounded-xl text-emerald-100 font-mono"
                />
                <span className="text-[9px] text-emerald-500">kg CO₂ / kWh</span>
              </div>
              
              <div>
                <label htmlFor="admin-gas-factor" className="block text-[10px] text-emerald-300/60 uppercase font-bold tracking-wide mb-1">Natural Gas Factor</label>
                <input
                  id="admin-gas-factor"
                  type="number"
                  step="0.1"
                  value={gasFactor}
                  onChange={(e) => setGasFactor(Number(e.target.value))}
                  className="w-full bg-emerald-950/45 border border-emerald-500/20 px-3 py-2 rounded-xl text-emerald-100 font-mono"
                />
                <span className="text-[9px] text-emerald-500">kg CO₂ / therm</span>
              </div>

              <div>
                <label htmlFor="admin-flight-factor" className="block text-[10px] text-emerald-300/60 uppercase font-bold tracking-wide mb-1">Flight Average Factor</label>
                <input
                  id="admin-flight-factor"
                  type="number"
                  step="10"
                  value={flightFactor}
                  onChange={(e) => setFlightFactor(Number(e.target.value))}
                  className="w-full bg-emerald-950/45 border border-emerald-500/20 px-3 py-2 rounded-xl text-emerald-100 font-mono"
                />
                <span className="text-[9px] text-emerald-500">kg CO₂ / segment</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-4">
          <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2">Registered Accounts Registry</h5>
          
          <div className="divide-y divide-emerald-500/10 max-h-[300px] overflow-y-auto">
            {users.map((u) => (
              <div key={u.id} className="flex justify-between items-center py-2.5 px-1 text-xs">
                <div>
                  <p className="font-bold text-emerald-100">{u.name}</p>
                  <span className="text-[10px] text-emerald-300/50">{u.email}</span>
                </div>
                
                <div className="text-right">
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">{u.role}</span>
                  <p className="text-[11px] text-emerald-400 font-mono mt-1">{u.points} credits</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="space-y-4">
          <h5 className="text-xs font-bold text-rose-300 uppercase tracking-wider mb-2">Flagged Social Content Queue</h5>
          
          {reports.length > 0 ? (
            reports.map((rep) => (
              <div key={rep.id} className="bg-red-500/5 border border-red-500/15 p-4 rounded-2xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-emerald-100">Report ID: {rep.id}</span>
                  <span className="font-semibold text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">Reason: {rep.reportReason}</span>
                </div>

                <div className="p-3 bg-emerald-950/60 border border-emerald-500/5 rounded-xl text-xs text-emerald-300">
                  <p className="text-[9px] uppercase font-bold text-emerald-500 mb-1">Author: {rep.postAuthor}</p>
                  <p className="italic font-light">"{rep.postContent}"</p>
                </div>

                <div className="flex gap-2 justify-end pt-1">
                  <button
                    onClick={() => handleDismissReport(rep.id)}
                    className="px-3.5 py-1.5 bg-emerald-950/45 hover:bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 rounded-lg text-[10px] font-bold transition-all"
                  >
                    Dismiss Flag
                  </button>

                  <button
                    onClick={() => handleActionReport(rep.id)}
                    className="px-3.5 py-1.5 bg-red-500/20 hover:bg-red-500/35 border border-red-500/30 text-red-300 rounded-lg text-[10px] font-bold transition-all"
                  >
                    Delete & Warn
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-emerald-300/40 text-xs">
              No reported content. Safe community environment.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
