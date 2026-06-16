'use client';

import React, { useState, useEffect } from 'react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Calendar, Trophy, Lightbulb, Compass, FileSpreadsheet, FileDown, PlusCircle, Trash, Check } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

interface DashboardProps {
  carbonRecords: any[];
  user: any;
  updateUserPoints: (points: number) => void;
}

export default function Dashboard({ carbonRecords, user, updateUserPoints }: DashboardProps) {
  const [goals, setGoals] = useState<any[]>([]);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState(100);
  const [newGoalCurrent, setNewGoalCurrent] = useState(150);
  const [newGoalDeadline, setNewGoalDeadline] = useState('2026-07-31');
  const [reports, setReports] = useState<any[]>([]);

  // Load goals
  useEffect(() => {
    setGoals(mockDB.getGoals());
  }, []);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    const added = mockDB.addGoal(newGoalTitle, newGoalTarget, newGoalCurrent, newGoalDeadline);
    setGoals(prev => [...prev, added]);
    setNewGoalTitle('');
    updateUserPoints(15);
    mockDB.addNotification('Goal Set!', `You set the goal: "${newGoalTitle}". Keep it up!`, 'report');
  };

  const handleExportPDF = () => {
    alert("Generating PDF Report...\n\nYour carbon savings report has been compiled and downloaded as EcoPulse_AI_Weekly_Report.pdf (Mock file).");
  };

  const handleExportExcel = () => {
    alert("Generating Excel Ledger...\n\nAll footprint historical parameters exported as EcoPulse_Carbon_Ledger.xlsx (Mock file).");
  };

  // Generate Weekly AI Report summary
  const generateWeeklyReport = () => {
    const nextReport = {
      id: Math.random().toString(36).substr(2, 9),
      title: `AI Weekly Health Audit - Week of ${new Date().toLocaleDateString()}`,
      scoreDelta: '-8.5%',
      generatedAt: new Date().toLocaleDateString(),
      recap: `Your transport footprint decreased by 14kg CO₂ due to walk challenges. However, food emissions rose slightly. To maintain your streak, substitute one dairy intake for oat-based products.`,
    };
    setReports(prev => [nextReport, ...prev]);
    updateUserPoints(10);
    mockDB.addNotification('Report Generated!', 'EcoPulse AI compiled your carbon performance metrics.', 'report');
  };

  return (
    <div className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Metric 1: Streak */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 relative overflow-hidden flex items-center gap-4">
          <div className="absolute top-0 right-0 p-1 bg-orange-500/25 rounded-bl-xl text-[10px] font-bold text-orange-400">
            STREAK ACTIVE
          </div>
          <div className="p-4 bg-orange-500/15 rounded-2xl border border-orange-500/20 text-orange-400">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-emerald-300/50 tracking-wider">Sustainability Streak</p>
            <p className="text-2xl font-extrabold font-outfit text-orange-400 mt-0.5">{user?.streak || 5} Days</p>
            <p className="text-[10px] text-emerald-500 font-medium">Keep completing daily challenges!</p>
          </div>
        </div>

        {/* Metric 2: Carbon Score */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 relative overflow-hidden flex items-center gap-4">
          <div className="p-4 bg-emerald-500/15 rounded-2xl border border-emerald-500/20 text-emerald-400">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-emerald-300/50 tracking-wider">Carbon Rating Score</p>
            <p className="text-2xl font-extrabold font-outfit text-emerald-400 mt-0.5">Grade A</p>
            <p className="text-[10px] text-emerald-500 font-medium">Top 15% in your community bracket</p>
          </div>
        </div>

        {/* Metric 3: Total Credits */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 relative overflow-hidden flex items-center gap-4">
          <div className="p-4 bg-yellow-500/15 rounded-2xl border border-yellow-500/20 text-yellow-400">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-emerald-300/50 tracking-wider">Eco Credits Redeemed</p>
            <p className="text-2xl font-extrabold font-outfit text-yellow-400 mt-0.5">{user?.points || 450} pts</p>
            <p className="text-[10px] text-emerald-500 font-medium">Spend credits at the Green Marketplace</p>
          </div>
        </div>

      </div>

      {/* Analytics Graph Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Footprint History Area Chart */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-outfit font-bold text-base text-emerald-100">Emission History Trend</h4>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/15 px-2.5 py-1 rounded-full">
              Historical CO₂
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={carbonRecords}>
                <defs>
                  <linearGradient id="colorFootprint" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(16, 185, 129, 0.05)" />
                <XAxis dataKey="month" stroke="rgba(16, 185, 129, 0.4)" style={{ fontSize: '10px' }} />
                <YAxis stroke="rgba(16, 185, 129, 0.4)" style={{ fontSize: '10px' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(2, 44, 34, 0.95)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff' }}
                  itemStyle={{ color: '#a7f3d0' }}
                />
                <Area type="monotone" dataKey="footprint_score" name="Carbon (kg CO₂)" stroke="#10b981" fillOpacity={1} fill="url(#colorFootprint)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Bar Chart */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-outfit font-bold text-base text-emerald-100">Carbon Category Distribution</h4>
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider bg-blue-500/15 px-2.5 py-1 rounded-full">
              Category-level
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={carbonRecords}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(16, 185, 129, 0.05)" />
                <XAxis dataKey="month" stroke="rgba(16, 185, 129, 0.4)" style={{ fontSize: '10px' }} />
                <YAxis stroke="rgba(16, 185, 129, 0.4)" style={{ fontSize: '10px' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(2, 44, 34, 0.95)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff' }}
                  itemStyle={{ color: '#a7f3d0' }}
                />
                <Bar dataKey="transportation" name="Transport" fill="#34d399" radius={[4, 4, 0, 0]} />
                <Bar dataKey="energy" name="Energy" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                <Bar dataKey="food" name="Food" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Goal Setting & AI weekly Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Goals Management Panel */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 flex flex-col justify-between">
          <div>
            <h4 className="font-outfit font-bold text-base text-emerald-100 mb-3 flex items-center gap-1.5">
              <Compass className="h-5 w-5 text-emerald-400" /> Active Reduction Targets
            </h4>
            
            <div className="space-y-3 max-h-[190px] overflow-y-auto pr-1">
              {goals.map((goal) => {
                const percent = Math.min(100, Math.round(((goal.current_co2 - goal.target_co2) / goal.current_co2) * 100));
                return (
                  <div key={goal.id} className="bg-emerald-950/45 border border-emerald-500/10 p-3 rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-emerald-100">{goal.title}</span>
                      <span className="text-emerald-400 font-mono">Target: {goal.target_co2} kg CO₂</span>
                    </div>

                    <div className="w-full bg-emerald-950 rounded-full h-2 overflow-hidden border border-emerald-500/10">
                      <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${percent > 0 ? percent : 10}%` }} />
                    </div>
                    
                    <div className="flex justify-between items-center text-[10px] text-emerald-300/50">
                      <span>Deadline: {goal.deadline}</span>
                      <span className="flex items-center gap-1 text-emerald-400">
                        <Check className="h-3 w-3" /> {percent > 0 ? percent : 0}% Mitigated
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleAddGoal} className="mt-4 pt-4 border-t border-emerald-500/10 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-[10px] font-bold text-emerald-300/50 uppercase tracking-wide mb-1">Goal Action</label>
              <input
                type="text"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder="e.g. Cut meat meals to 3/wk"
                className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none px-3 py-2 rounded-xl text-emerald-100 text-xs transition-all"
                required
              />
            </div>
            
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-emerald-300/50 uppercase tracking-wide mb-1">Target CO₂</label>
                <input
                  type="number"
                  value={newGoalTarget}
                  onChange={(e) => setNewGoalTarget(Number(e.target.value))}
                  className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none px-3 py-2 rounded-xl text-emerald-100 text-xs transition-all"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl shadow-lg border border-emerald-400/20 hover:scale-105 active:scale-95 transition-all text-xs font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
          </form>
        </div>

        {/* AI Reports & Export Panel */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-outfit font-bold text-base text-emerald-100 flex items-center gap-1.5">
                <Lightbulb className="h-5 w-5 text-emerald-400" /> AI Insights & Weekly Audits
              </h4>
              <button
                onClick={generateWeeklyReport}
                className="px-2.5 py-1 text-[10px] bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/30 text-emerald-300 rounded-lg transition-all font-bold"
              >
                Audit Metrics
              </button>
            </div>

            <div className="space-y-3 max-h-[170px] overflow-y-auto pr-1">
              {reports.length > 0 ? (
                reports.map((report) => (
                  <div key={report.id} className="bg-emerald-500/5 border border-emerald-500/15 p-3 rounded-xl">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-emerald-100">{report.title}</span>
                      <span className="text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30 font-mono font-bold">{report.scoreDelta}</span>
                    </div>
                    <p className="text-[11px] text-emerald-300/70 mt-1.5 leading-relaxed">{report.recap}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-emerald-300/40 text-xs">
                  No active reports compiled. Click "Audit Metrics" to invoke the AI review suite.
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-emerald-500/10">
            <button
              onClick={handleExportPDF}
              className="flex-1 py-2.5 bg-emerald-950/45 hover:bg-emerald-500/10 border border-emerald-500/25 rounded-xl font-semibold text-emerald-300 text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <FileDown className="h-4 w-4" /> Export PDF
            </button>
            
            <button
              onClick={handleExportExcel}
              className="flex-1 py-2.5 bg-emerald-950/45 hover:bg-emerald-500/10 border border-emerald-500/25 rounded-xl font-semibold text-emerald-300 text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <FileSpreadsheet className="h-4 w-4" /> Export Excel
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
