'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sliders, Leaf, TreePine, Sparkles, CheckCircle2 } from 'lucide-react';

export default function CarbonSimulator() {
  // Input sliders
  const [flights, setFlights] = useState(4); // yearly
  const [carKm, setCarKm] = useState(300); // weekly
  const [meatMeals, setMeatMeals] = useState(10); // weekly
  const [shopping, setShopping] = useState(15); // monthly

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // base calculation factors
  const flightFactor = 900; 
  const carFactor = 0.20 * 52; 
  const meatFactor = 1.5 * 52; 
  const shoppingFactor = 12 * 12;

  const currentFootprint = Math.round(
    (flights * flightFactor) + 
    (carKm * carFactor) + 
    (meatMeals * meatFactor) + 
    (shopping * shoppingFactor)
  );

  const baselineFootprint = 15000;
  const co2Saved = Math.max(0, baselineFootprint - currentFootprint);
  const treesSaved = Math.round(co2Saved / 22);

  // Growing tree canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = 280);
    const height = (canvas.height = 280);

    ctx.clearRect(0, 0, width, height);

    // Calculate growth factor based on savings
    const maxSavings = 12000; 
    const growthPercent = Math.min(1.0, co2Saved / maxSavings);
    const growthFactor = 0.35 + (growthPercent * 0.65);

    // Draw shaded soil mound base
    const moundGrad = ctx.createLinearGradient(0, height - 20, 0, height);
    moundGrad.addColorStop(0, '#13281f');
    moundGrad.addColorStop(1, '#05110c');
    ctx.fillStyle = moundGrad;
    ctx.beginPath();
    ctx.ellipse(width / 2, height - 10, 80, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw little grass shoots
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const gx = width / 2 - 40 + i * 16 + (Math.random() - 0.5) * 6;
      ctx.beginPath();
      ctx.moveTo(gx, height - 12);
      ctx.quadraticCurveTo(gx - 2, height - 20, gx - 5, height - 22);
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

      // Trunk brown grading to green tips
      ctx.strokeStyle = depth > 3 ? '#78350f' : '#047857';
      ctx.lineWidth = branchWidth;

      ctx.translate(startX, startY);
      ctx.rotate(angle * Math.PI / 180);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -len);
      ctx.stroke();

      // Draw leaves & pink blossom nodes on tips
      if (len < 12) {
        // leaf 1
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.ellipse(0, -len, 4, 6, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // leaf 2
        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.ellipse(2, -len - 2, 3, 5, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // Soft pink cherry blossom node on higher savings
        if (growthPercent > 0.45 && Math.random() > 0.3) {
          ctx.fillStyle = '#fbcfe8'; // cherry pink
          ctx.beginPath();
          ctx.arc(-2, -len + 1, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        return;
      }

      const nextLen = len * 0.76;
      const nextWidth = branchWidth * 0.72;

      // Recursive branches
      const branchesCount = growthPercent > 0.65 ? 3 : 2;
      const angleDelta = 22 + (1 - growthPercent) * 12;

      if (branchesCount === 3) {
        drawBranch(0, -len, nextLen, -angleDelta, nextWidth, depth - 1);
        drawBranch(0, -len, nextLen * 0.85, (Math.random() - 0.5) * 5, nextWidth, depth - 1);
        drawBranch(0, -len, nextLen, angleDelta, nextWidth, depth - 1);
      } else {
        drawBranch(0, -len, nextLen, -angleDelta, nextWidth, depth - 1);
        drawBranch(0, -len, nextLen, angleDelta, nextWidth, depth - 1);
      }

      ctx.restore();
    };

    // Begin drawing trunk
    const baseLength = 40 + (growthFactor * 35);
    const baseWidth = 5.5 + (growthFactor * 4);

    drawBranch(width / 2, height - 12, baseLength, 0, baseWidth, 6);

  }, [co2Saved]);

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15 flex flex-col justify-between shadow-2xl">
      
      {/* Bioluminescent Highlight Node */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />

      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-emerald-400" />
            <h4 className="font-outfit font-extrabold text-lg text-emerald-100">Carbon Reduction Simulator</h4>
          </div>
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            Mitigation Lab
          </span>
        </div>

        <p className="text-sm text-emerald-300/60 mb-5 font-light leading-relaxed">
          Adjust lifestyle parameters to simulate offsets. The carbon reduction tree grows taller and sprouts pink blossoms as your footprint decreases.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Sliders Console */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                <span>YEARLY FLIGHTS (0 - 20)</span>
                <span className="font-bold text-emerald-400">{flights} flights</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                step="1"
                value={flights}
                onChange={(e) => setFlights(Number(e.target.value))}
                className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                <span>WEEKLY COMMUTING CAR USE (0 - 1000 km)</span>
                <span className="font-bold text-emerald-400">{carKm} km</span>
              </div>
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={carKm}
                onChange={(e) => setCarKm(Number(e.target.value))}
                className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                <span>MEAT MEALS CONSUMED (0 - 30/week)</span>
                <span className="font-bold text-emerald-400">{meatMeals} meals</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={meatMeals}
                onChange={(e) => setMeatMeals(Number(e.target.value))}
                className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                <span>SHOPPING FREQUENCY (0 - 50 purchases/month)</span>
                <span className="font-bold text-emerald-400">{shopping} orders</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="2"
                value={shopping}
                onChange={(e) => setShopping(Number(e.target.value))}
                className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>

          {/* Canvas Grower Visualizer */}
          <div className="flex flex-col items-center justify-center p-4 bg-emerald-950/20 border border-emerald-500/10 rounded-2xl relative overflow-hidden">
            <canvas
              ref={canvasRef}
              className="w-[280px] h-[280px] object-contain transition-all duration-500"
            />

            {/* Floating Grow Label */}
            <div className="absolute top-3 right-3 flex items-center gap-1 text-[9px] font-bold text-emerald-400 font-mono">
              <TreePine className="h-3.5 w-3.5 text-emerald-400" /> TREE GROWTH STATE
            </div>

            {/* Micro score board overlay */}
            <div className="w-full grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-emerald-500/10 text-center">
              <div>
                <p className="text-[9px] uppercase font-bold text-emerald-300/50 tracking-wider">PROJECTED CO₂</p>
                <p className="text-sm font-extrabold font-outfit text-yellow-400 mt-0.5">{currentFootprint.toLocaleString()} kg/yr</p>
              </div>
              <div>
                <p className="text-[9px] uppercase font-bold text-emerald-300/50 tracking-wider">CO₂ MITIGATED</p>
                <p className="text-sm font-extrabold font-outfit text-emerald-400 mt-0.5">{co2Saved.toLocaleString()} kg/yr</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulator Metrics Dashboard */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="bg-emerald-950/45 p-3 rounded-2xl border border-emerald-500/5 text-center">
          <p className="text-[9px] uppercase font-bold text-emerald-300/60 tracking-wider">Global Average</p>
          <p className="text-sm font-extrabold font-outfit text-rose-400 mt-0.5">16,000 kg</p>
        </div>

        <div className="bg-emerald-950/45 p-3 rounded-2xl border border-emerald-500/5 text-center">
          <p className="text-[9px] uppercase font-bold text-emerald-300/60 tracking-wider">Your Projection</p>
          <p className="text-sm font-extrabold font-outfit text-emerald-300 mt-0.5">{currentFootprint.toLocaleString()} kg</p>
        </div>

        <div className="bg-emerald-950/45 p-3 rounded-2xl border border-emerald-500/5 text-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-0.5 bg-emerald-500/20 rounded-bl">
            <Leaf className="h-3 w-3 text-emerald-400 animate-pulse" />
          </div>
          <p className="text-[9px] uppercase font-bold text-emerald-300/60 tracking-wider">Trees Saved</p>
          <p className="text-sm font-extrabold font-outfit text-emerald-400 mt-0.5">+{treesSaved}</p>
        </div>
      </div>
    </div>
  );
}
