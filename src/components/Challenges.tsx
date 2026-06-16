'use client';

import React, { useState, useEffect } from 'react';
import { Award, Zap, Footprints, Trash2, Salad, ZapOff, CheckCircle2, Star, Sparkles } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

interface ChallengesProps {
  user: any;
  onChallengeCompleted: () => void;
}

export default function Challenges({ user, onChallengeCompleted }: ChallengesProps) {
  const [challenges, setChallenges] = useState<any[]>([]);

  useEffect(() => {
    setChallenges(mockDB.getChallenges());
  }, []);

  const handleComplete = (id: string) => {
    const updated = mockDB.completeChallenge(id);
    setChallenges(updated);
    onChallengeCompleted(); // notify parent to reload user info
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Footprints':
        return <Footprints className="h-5 w-5 text-emerald-400" />;
      case 'Salad':
        return <Salad className="h-5 w-5 text-emerald-400" />;
      case 'Trash2':
        return <Trash2 className="h-5 w-5 text-emerald-400" />;
      case 'ZapOff':
        return <ZapOff className="h-5 w-5 text-emerald-400" />;
      default:
        return <Award className="h-5 w-5 text-emerald-400" />;
    }
  };

  const badges = [
    { id: 'leaf-pioneer', name: 'Leaf Pioneer', desc: 'Calculated initial footprint and joined EcoPulse.', icon: '🌱', unlocked: true },
    { id: 'plastic-warrior', name: 'Plastic Warrior', desc: 'Completed the Zero Single-Use Plastics challenge.', icon: '🥤', unlocked: user?.badges?.includes('plastic-warrior') || false },
    { id: 'carbon-slayer', name: 'Carbon Slayer', desc: 'Acquired more than 600 total Eco Credits.', icon: '⚔️', unlocked: user?.badges?.includes('carbon-slayer') || false },
    { id: 'energy-guardian', name: 'Energy Guardian', desc: 'Logged renewable electricity offsets.', icon: '⚡', unlocked: false },
    { id: 'commute-hero', name: 'Commute Hero', desc: 'Mitigated over 50kg CO2 via clean travel.', icon: '🚲', unlocked: false },
  ];

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15">
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-emerald-400" />
          <h4 className="font-outfit font-bold text-lg text-emerald-100">Sustainability Challenges</h4>
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/25">
          Gamification Lab
        </span>
      </div>

      <p className="text-sm text-emerald-300/60 mb-5">
        Complete daily action steps to earn Eco Credits, unlock prestigious badges, and grow your streaks. Small habits generate compounding savings.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Daily Challenges list */}
        <div className="space-y-4">
          <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Zap className="h-4.5 w-4.5 text-yellow-400" /> Active Daily Tasks
          </h5>

          <div className="space-y-3">
            {challenges.map((c) => (
              <div
                key={c.id}
                className={`border rounded-2xl p-4 flex gap-4 items-start transition-all ${
                  c.completed
                    ? 'bg-emerald-950/20 border-emerald-500/10 opacity-70'
                    : 'bg-emerald-950/45 border-emerald-500/10 hover:border-emerald-500/25'
                }`}
              >
                <div className="p-3 bg-emerald-500/15 rounded-xl border border-emerald-500/20 text-emerald-400 shrink-0">
                  {getIcon(c.icon)}
                </div>

                <div className="flex-1 space-y-1.5">
                  <div className="flex justify-between items-start">
                    <h6 className="font-bold text-xs text-emerald-100">{c.title}</h6>
                    <span className="text-[9px] font-mono font-bold text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20">+{c.points} pts</span>
                  </div>

                  <p className="text-[11px] text-emerald-300/60 leading-relaxed font-light">{c.description}</p>
                  
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">{c.category}</span>
                    
                    {c.completed ? (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                        <CheckCircle2 className="h-4 w-4" /> Claimed
                      </span>
                    ) : (
                      <button
                        onClick={() => handleComplete(c.id)}
                        className="px-3.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg shadow-lg border border-emerald-400/20 text-[10px] font-bold transition-all cursor-pointer"
                      >
                        Log Completed
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Badges and Rewards System */}
        <div className="space-y-4">
          <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Star className="h-4.5 w-4.5 text-yellow-400" /> Unlockable Badges
          </h5>

          <div className="bg-emerald-950/30 border border-emerald-500/10 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`p-3 rounded-xl border flex gap-2.5 items-center transition-all ${
                  b.unlocked
                    ? 'bg-emerald-500/10 border-emerald-400/30 shadow-md shadow-emerald-500/5'
                    : 'bg-emerald-950/45 border-emerald-500/5 opacity-40'
                }`}
              >
                <span className="text-2xl shrink-0">{b.icon}</span>
                <div className="space-y-0.5">
                  <h6 className="font-bold text-[11px] text-emerald-100 flex items-center gap-1">
                    {b.name}
                    {b.unlocked && <Sparkles className="h-3 w-3 text-yellow-400" />}
                  </h6>
                  <p className="text-[9px] text-emerald-300/60 leading-tight font-light">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
