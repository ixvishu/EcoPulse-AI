'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sliders, Leaf, TreePine, Sparkles, CheckCircle2, ShieldAlert, Activity, BarChart2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface GridProject {
  id: string;
  name: string;
  desc: string;
  reductionPercent: number; // energy/co2 reduction
  costCredits: number;
  active: boolean;
}

export default function CarbonSimulator() {
  // Input sliders (Personal habits)
  const [flights, setFlights] = useState(4); // yearly
  const [carKm, setCarKm] = useState(300); // weekly
  const [meatMeals, setMeatMeals] = useState(10); // weekly
  const [shopping, setShopping] = useState(15); // monthly

  // Infrastructure sandbox upgrades
  const [gridProjects, setGridProjects] = useState<GridProject[]>([
    { id: 'gp-1', name: 'Clean Solar Farms', desc: 'Deploys localized photovoltaic arrays to replace coal grids.', reductionPercent: 0.25, costCredits: 200, active: false },
    { id: 'gp-2', name: 'Smart Power Distribution', desc: 'Optimizes grid routing to minimize utility leakage.', reductionPercent: 0.15, costCredits: 150, active: false },
    { id: 'gp-3', name: 'EV Transit Integration', desc: 'Replaces municipal diesel transport with battery grids.', reductionPercent: 0.20, costCredits: 300, active: false },
    { id: 'gp-4', name: 'Urban Forest Canopy', desc: 'Integrates micro-parks to absorb structural city carbon.', reductionPercent: 0.10, costCredits: 250, active: false },
    { id: 'gp-5', name: 'Commercial Heat Reclaim', desc: 'Forces heavy industry to capture and repurpose waste heat.', reductionPercent: 0.12, costCredits: 180, active: false },
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Carbon factors
  const flightFactor = 900; 
  const carFactor = 0.20 * 52; 
  const meatFactor = 1.5 * 52; 
  const shoppingFactor = 12 * 12;

  // Base personal carbon
  const baseFootprint = Math.round(
    (flights * flightFactor) + 
    (carKm * carFactor) + 
    (meatMeals * meatFactor) + 
    (shopping * shoppingFactor)
  );

  // Apply reductions from active grid projects
  const activeUpgrades = gridProjects.filter(p => p.active);
  const totalReductionFactor = activeUpgrades.reduce((acc, p) => acc + p.reductionPercent, 0);
  
  const currentFootprint = Math.round(baseFootprint * (1 - Math.min(0.75, totalReductionFactor)));
  const co2Saved = Math.max(0, 16000 - currentFootprint);
  const treesSaved = Math.round(co2Saved / 22);

  // Grid efficiency metric (0% to 100%)
  const gridEfficiency = Math.round(totalReductionFactor * 120); // max scale is 100%

  // Generate decadal forecast chart data
  const generateDecadalForecast = () => {
    const years = [2026, 2030, 2035, 2040, 2045];
    return years.map((yr, idx) => {
      // carbon decays over time faster if more projects are active
      const timeFactor = Math.pow(0.96 - (totalReductionFactor * 0.12), idx);
      const value = Math.round(currentFootprint * timeFactor);
      return {
        year: String(yr),
        Footprint: value,
        NetZeroTarget: Math.round(15000 * Math.pow(0.75, idx)), // standard declining curve
      };
    });
  };

  const chartData = generateDecadalForecast();

  // Growing tree canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = 240);
    const height = (canvas.height = 240);

    ctx.clearRect(0, 0, width, height);

    // Calculate growth factor based on savings & upgrades
    const maxSavings = 14000; 
    const growthPercent = Math.min(1.0, co2Saved / maxSavings);
    const growthFactor = 0.35 + (growthPercent * 0.65);

    // Draw soil base
    const moundGrad = ctx.createLinearGradient(0, height - 20, 0, height);
    moundGrad.addColorStop(0, '#11221b');
    moundGrad.addColorStop(1, '#030806');
    ctx.fillStyle = moundGrad;
    ctx.beginPath();
    ctx.ellipse(width / 2, height - 10, 70, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw visual grass shoots
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const gx = width / 2 - 30 + i * 15 + (Math.random() - 0.5) * 4;
      ctx.beginPath();
      ctx.moveTo(gx, height - 12);
      ctx.quadraticCurveTo(gx - 1, height - 18, gx - 4, height - 20);
      ctx.stroke();
    }

    // Helper: Draw tree branch recursively
    const drawBranch = (
      startX: number,
      startY: number,
      len: number,
      angle: number,
      branchWidth: number,
      depth: number
    ) => {
      ctx.beginPath();
      ctx.save();

      // Trunk brown grading to deep green tips
      ctx.strokeStyle = depth > 3 ? '#854d0e' : '#059669';
      ctx.lineWidth = branchWidth;

      ctx.translate(startX, startY);
      ctx.rotate(angle * Math.PI / 180);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -len);
      ctx.stroke();

      // Draw leaves & pink blossom nodes on tips
      if (len < 10) {
        // leaf 1
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.ellipse(0, -len, 3, 5, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // leaf 2
        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.ellipse(2, -len - 1, 2, 4, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // Cherry blossoms on higher efficiency
        if (gridEfficiency > 40 && Math.random() > 0.4) {
          ctx.fillStyle = '#f9a8d4'; // cherry blossom pink
          ctx.beginPath();
          ctx.arc(-2, -len + 1, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        return;
      }

      const nextLen = len * 0.75;
      const nextWidth = branchWidth * 0.70;

      // Recursive branches
      const branchesCount = gridEfficiency > 50 ? 3 : 2;
      const angleDelta = 20 + (1 - growthPercent) * 10;

      if (branchesCount === 3) {
        drawBranch(0, -len, nextLen, -angleDelta, nextWidth, depth - 1);
        drawBranch(0, -len, nextLen * 0.82, (Math.random() - 0.5) * 4, nextWidth, depth - 1);
        drawBranch(0, -len, nextLen, angleDelta, nextWidth, depth - 1);
      } else {
        drawBranch(0, -len, nextLen, -angleDelta, nextWidth, depth - 1);
        drawBranch(0, -len, nextLen, angleDelta, nextWidth, depth - 1);
      }

      ctx.restore();
    };

    // Begin drawing trunk
    const baseLength = 35 + (growthFactor * 30);
    const baseWidth = 4.5 + (growthFactor * 3.5);

    drawBranch(width / 2, height - 12, baseLength, 0, baseWidth, 6);

  }, [currentFootprint, gridProjects]);

  const toggleProject = (id: string) => {
    setGridProjects(prev => prev.map(proj => 
      proj.id === id ? { ...proj, active: !proj.active } : proj
    ));
  };

  // SVG Needle Rotation Calculation
  const needleRotation = -90 + (Math.min(100, gridEfficiency) * 1.8);

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15 flex flex-col justify-between shadow-2xl">
      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-emerald-400" />
          <h4 className="font-outfit font-extrabold text-lg text-emerald-100">Carbon Decarbonization Lab</h4>
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
          Decarbonization Sandbox
        </span>
      </div>

      <p className="text-sm text-emerald-300/60 mb-6 font-light leading-relaxed">
        Toggle smart city infrastructure switches to simulate macro grid improvements. Observe the projected 20-year emission curves and check the grid decarbonization needle.
      </p>

      {/* Main Console Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Sliders & Infrastructure Toggles */}
        <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
          
          {/* Sliders Console */}
          <div className="space-y-4">
            <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider pb-2 border-b border-emerald-500/5">
              1. Personal Footprint Metrics
            </h5>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-[10px] font-bold text-emerald-300 mb-1.5">
                  <span>FLIGHTS (YR)</span>
                  <span className="text-emerald-400 font-mono">{flights} flts</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={flights}
                  aria-label="Yearly flight commutes count"
                  onChange={(e) => setFlights(Number(e.target.value))}
                  className="w-full h-1 bg-emerald-950/60 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-bold text-emerald-300 mb-1.5">
                  <span>CAR USE (WK)</span>
                  <span className="text-emerald-400 font-mono">{carKm} km</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="800"
                  step="50"
                  value={carKm}
                  aria-label="Weekly commuting car distance"
                  onChange={(e) => setCarKm(Number(e.target.value))}
                  className="w-full h-1 bg-emerald-950/60 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Infrastructure Grid Switches */}
          <div className="space-y-3 pt-2">
            <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-wider pb-2 border-b border-emerald-500/5">
              2. Grid Infrastructure Sandbox
            </h5>

            <div className="space-y-2 max-h-[185px] overflow-y-auto pr-1">
              {gridProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => toggleProject(proj.id)}
                  role="switch"
                  aria-checked={proj.active}
                  aria-label={`Toggle grid infrastructure upgrade: ${proj.name}`}
                  className={`w-full text-left p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                    proj.active
                      ? 'bg-emerald-500/10 border-emerald-400 text-emerald-300'
                      : 'bg-emerald-950/25 border-emerald-500/5 text-emerald-100/70 hover:border-emerald-500/20'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs font-outfit">{proj.name}</span>
                      <span className="text-[9px] font-bold text-emerald-400">-{proj.reductionPercent * 100}% CO₂</span>
                    </div>
                    <p className="text-[10px] text-emerald-300/50 leading-relaxed font-light">{proj.desc}</p>
                  </div>
                  
                  {/* Visual switch button */}
                  <div className={`w-8 h-4.5 rounded-full p-0.5 transition-all ${proj.active ? 'bg-emerald-400' : 'bg-emerald-950 border border-emerald-500/20'}`}>
                    <div className={`w-3.5 h-3.5 rounded-full bg-slate-900 transition-all ${proj.active ? 'translate-x-3.5' : 'translate-x-0'}`} />
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Visualization & Decadal Chart */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          
          {/* Top visual row: canvas tree + rotating gauge */}
          <div className="grid grid-cols-2 gap-3 items-stretch">
            
            {/* Tree Growth Panel */}
            <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-3 flex flex-col items-center justify-center relative overflow-hidden">
              <canvas ref={canvasRef} aria-label="Animated tree visualization demonstrating carbon reduction growth" className="w-[120px] h-[120px] object-contain" />
              <span className="absolute top-2 left-2 text-[7px] font-bold text-emerald-400 font-mono tracking-widest">
                BIOME GROWTH
              </span>
            </div>

            {/* Decarbonization Efficiency Needle Gauge */}
            <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-3 flex flex-col items-center justify-between relative overflow-hidden text-center">
              <span className="absolute top-2 left-2 text-[7px] font-bold text-emerald-400 font-mono tracking-widest">
                GRID EFFICIENCY
              </span>

              {/* SVG Gauge Visual */}
              <div className="relative w-20 h-10 mt-6 overflow-hidden">
                <svg role="img" aria-label={`Grid Efficiency Gauge: ${gridEfficiency}% Rating`} className="w-full h-full" viewBox="0 0 100 50">
                  <defs>
                    <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f87171" />
                      <stop offset="50%" stopColor="#fbbf24" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 10,50 A 40,40 0 0,1 90,50"
                    fill="none"
                    stroke="url(#gaugeGradient)"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  {/* Needle indicator */}
                  <line
                    x1="50"
                    y1="50"
                    x2="50"
                    y2="15"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{
                      transform: `rotate(${needleRotation}deg)`,
                      transformOrigin: '50px 50px',
                      transition: 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  />
                  <circle cx="50" cy="50" r="4" fill="#ffffff" />
                </svg>
              </div>
              
              <div className="space-y-0.5">
                <p className="text-[10px] font-bold font-mono text-emerald-300">{gridEfficiency}% Rating</p>
                <p className="text-[8px] text-emerald-400/60 uppercase font-bold tracking-widest">
                  {gridEfficiency >= 60 ? 'ECO-SECURE' : gridEfficiency >= 25 ? 'BALANCED' : 'HIGH EMISSION'}
                </p>
              </div>
            </div>

          </div>

          {/* Decadal Carbon Projection Recharts Line Chart */}
          <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-3.5 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1 text-[8px] font-bold text-emerald-300 uppercase tracking-widest">
              <span>Decadal CO₂ Projections</span>
              <span className="text-yellow-400">Net Zero Target Curve</span>
            </div>
            
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(16, 185, 129, 0.04)" />
                  <XAxis dataKey="year" stroke="rgba(16, 185, 129, 0.3)" style={{ fontSize: '9px' }} />
                  <YAxis stroke="rgba(16, 185, 129, 0.3)" style={{ fontSize: '9px' }} width={25} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(2, 44, 34, 0.95)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '8px', fontSize: '9px' }}
                    labelStyle={{ color: '#fff' }}
                    itemStyle={{ color: '#a7f3d0' }}
                  />
                  <Line type="monotone" dataKey="Footprint" name="Your Path" stroke="#34d399" strokeWidth={2} dot={{ r: 2 }} />
                  <Line type="monotone" dataKey="NetZeroTarget" name="Net-Zero" stroke="#fbbf24" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Dashboard parameters */}
      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-emerald-500/5 pt-4">
        <div className="bg-emerald-950/45 p-2.5 rounded-xl border border-emerald-500/5 text-center">
          <p className="text-[8px] uppercase font-bold text-emerald-300/50 tracking-wider">Gross Baseline</p>
          <p className="text-xs font-extrabold font-outfit text-rose-400 mt-0.5">{baseFootprint.toLocaleString()} kg/yr</p>
        </div>

        <div className="bg-emerald-950/45 p-2.5 rounded-xl border border-emerald-500/5 text-center">
          <p className="text-[8px] uppercase font-bold text-emerald-300/50 tracking-wider">Active Projection</p>
          <p className="text-xs font-extrabold font-outfit text-emerald-300 mt-0.5">{currentFootprint.toLocaleString()} kg/yr</p>
        </div>

        <div className="bg-emerald-950/45 p-2.5 rounded-xl border border-emerald-500/5 text-center">
          <p className="text-[8px] uppercase font-bold text-emerald-300/50 tracking-wider">Forestry equivalent</p>
          <p className="text-xs font-extrabold font-outfit text-yellow-400 mt-0.5">+{treesSaved} Trees</p>
        </div>
      </div>

    </div>
  );
}
