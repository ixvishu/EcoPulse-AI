'use client';

import React, { useState, useEffect } from 'react';
import { Leaf, Award, FileText, CheckCircle2, ChevronRight, Send, ArrowRight, ShieldCheck, Heart, Sparkles, AlertCircle, Printer, X, Download } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

interface OffsetsProps {
  user: any;
  onOffsetComplete: () => void;
  carbonRecords: any[];
}

export default function Offsets({ user, onOffsetComplete, carbonRecords }: OffsetsProps) {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [offsetAmount, setOffsetAmount] = useState<number>(50); // initial offset amount (kg)
  const [activeCertificate, setActiveCertificate] = useState<any | null>(null);
  const [offsetting, setOffsetting] = useState(false);

  // Projects definition
  const projects = [
    {
      id: 'proj-m1',
      name: 'Madagascar Mangrove Reforestation',
      category: 'Blue Carbon / Forestry',
      credit_rate: 10, // 10 credits per 1kg CO2
      location: 'Madagascar Coastal Grid',
      desc: 'Restores vital mangrove ecosystems that capture up to 5x more carbon than land rainforests per acre.',
      image_url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=400',
    },
    {
      id: 'proj-a1',
      name: 'Amazon Rainforest Conservation',
      category: 'Ecosystem Protection',
      credit_rate: 12, // 12 credits per 1kg CO2
      location: 'Acre State, Brazil',
      desc: 'Protects critical old-growth rainforest blocks from illegal logging and preserves local biodiversity hotspots.',
      image_url: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=400',
    },
    {
      id: 'proj-s1',
      name: 'Solar Microgrids in Kenya',
      category: 'Community Renewable',
      credit_rate: 8, // 8 credits per 1kg CO2
      location: 'Sub-Saharan Rural Kenya',
      desc: 'Replaces dirty diesel generators with high-efficiency solar microgrids, empowering local clean energy nets.',
      image_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=400',
    },
    {
      id: 'proj-g1',
      name: 'Great Plains Grassland Restoration',
      category: 'Soil Sequestration',
      credit_rate: 9, // 9 credits per 1kg CO2
      location: 'Montana, USA',
      desc: 'Restores historical native prairie grass roots to sequester deep carbon deposits and protect habitats.',
      image_url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=400',
    }
  ];

  useEffect(() => {
    setCertificates(mockDB.getCertificates());
    setSelectedProject(projects[0]);
  }, []);

  const totalCarbonCalculated = carbonRecords.reduce((acc, r) => acc + r.footprint_score, 0);
  const totalCarbonRetired = certificates.reduce((acc, c) => acc + c.amount_kg, 0);
  const netCarbonBalance = Math.max(0, totalCarbonCalculated - totalCarbonRetired);

  const creditsRequired = offsetAmount * (selectedProject?.credit_rate || 10);

  const handleRetireCarbon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in to retire carbon offsets.");
      return;
    }

    if (offsetAmount <= 0) {
      alert("Please specify a valid weight of carbon to offset.");
      return;
    }

    if (user.points < creditsRequired) {
      alert(`Insufficient Eco Credits!\n\nThis offset requires ${creditsRequired} credits. You have ${user.points} credits.\n\nEarn more credits by completing daily challenges or logging footprint calculations.`);
      return;
    }

    setOffsetting(true);

    setTimeout(() => {
      const newCert = mockDB.retireCarbon(
        selectedProject.name,
        selectedProject.category,
        offsetAmount,
        creditsRequired
      );
      
      setCertificates(mockDB.getCertificates());
      setOffsetting(false);
      onOffsetComplete(); // notify page component to refresh user credentials
      setActiveCertificate(newCert); // Open certificate modal instantly

      alert(`Offset Successful!\n\nYou successfully retired ${offsetAmount} kg CO₂ via the "${selectedProject.name}" project.\nYour carbon retirement certificate is now active.`);
    }, 1500);
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Footprint */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 relative overflow-hidden flex items-center gap-4">
          <div className="p-4 bg-red-500/10 rounded-2xl border border-red-500/20 text-red-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-emerald-300/50 tracking-wider">Gross Annual Footprint</p>
            <p className="text-2xl font-extrabold font-outfit text-red-400 mt-0.5">{totalCarbonCalculated.toLocaleString()} kg CO₂</p>
            <p className="text-[10px] text-emerald-500 font-medium">Derived from calculator logs</p>
          </div>
        </div>

        {/* Total Retired */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 relative overflow-hidden flex items-center gap-4">
          <div className="p-4 bg-emerald-500/15 rounded-2xl border border-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-emerald-300/50 tracking-wider">Total Carbon Retired</p>
            <p className="text-2xl font-extrabold font-outfit text-emerald-400 mt-0.5">{totalCarbonRetired.toLocaleString()} kg CO₂</p>
            <p className="text-[10px] text-emerald-500 font-medium">Registered offset retirements</p>
          </div>
        </div>

        {/* Net Carbon Balance */}
        <div className="glass-panel p-5 rounded-3xl border border-emerald-500/15 relative overflow-hidden flex items-center gap-4">
          <div className={`p-4 rounded-2xl border ${netCarbonBalance === 0 ? 'bg-yellow-500/15 border-yellow-500/20 text-yellow-400' : 'bg-blue-500/15 border-blue-500/20 text-blue-400'}`}>
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-emerald-300/50 tracking-wider">Net Carbon Balance</p>
            <p className={`text-2xl font-extrabold font-outfit mt-0.5 ${netCarbonBalance === 0 ? 'text-yellow-400' : 'text-blue-400'}`}>
              {netCarbonBalance.toLocaleString()} kg CO₂
            </p>
            <p className="text-[10px] text-emerald-500 font-medium">
              {netCarbonBalance === 0 ? '🏆 Net Zero Achieved!' : 'Offset remaining to reach Net Zero'}
            </p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Project Catalog & Offset Panel */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-emerald-500/15">
            <h4 className="font-outfit font-bold text-lg text-emerald-100 mb-4 flex items-center gap-2">
              <Leaf className="h-5 w-5 text-emerald-400" /> Curated Mitigation Projects
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedProject(proj)}
                  aria-label={`Select offset project: ${proj.name}`}
                  className={`text-left w-full rounded-2xl overflow-hidden border transition-all flex flex-col justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                    selectedProject?.id === proj.id
                      ? 'bg-emerald-500/10 border-emerald-400 shadow-lg shadow-emerald-500/5 scale-[1.01]'
                      : 'bg-emerald-950/20 border-emerald-500/10 hover:border-emerald-500/25 hover:bg-emerald-500/5'
                  }`}
                >
                  <div className="h-32 relative overflow-hidden bg-emerald-900">
                    <img src={proj.image_url} alt={proj.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2.5 right-2.5 text-[9px] font-bold text-emerald-300 bg-emerald-950/80 backdrop-blur-sm px-2 py-0.5 rounded border border-emerald-500/25">
                      {proj.category}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <div>
                      <h5 className="font-outfit font-bold text-sm text-emerald-100">{proj.name}</h5>
                      <p className="text-[10px] text-emerald-400 font-mono mt-0.5">{proj.location}</p>
                    </div>
                    <p className="text-[11px] text-emerald-300/60 leading-relaxed font-light">{proj.desc}</p>
                    <div className="pt-2 flex justify-between items-center text-[10px] font-bold text-emerald-300 uppercase tracking-wide border-t border-emerald-500/5">
                      <span>Rate:</span>
                      <span className="text-yellow-400 font-mono">{proj.credit_rate} Credits / 1kg</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Calculation/Checkout Panel */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Carbon retirement form */}
          <div className="glass-panel rounded-3xl p-6 border border-emerald-500/15 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

            <h4 className="font-outfit font-bold text-base text-emerald-100 mb-4 flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 text-emerald-400 animate-pulse" /> Retire Carbon Ledger
            </h4>

            {selectedProject ? (
              <form onSubmit={handleRetireCarbon} className="space-y-4">
                <div className="bg-emerald-950/45 border border-emerald-500/10 p-3.5 rounded-xl text-xs space-y-1">
                  <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Active Target Project</p>
                  <p className="font-bold text-emerald-100 truncate">{selectedProject.name}</p>
                  <p className="text-[10px] text-emerald-300/50 mt-1">Offset Rate: {selectedProject.credit_rate} Credits/kg CO₂</p>
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs font-semibold text-emerald-300 mb-2">
                    <span>RETIREMENT WEIGHT</span>
                    <span className="font-bold text-emerald-400">{offsetAmount} kg CO₂</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="10"
                    value={offsetAmount}
                    aria-label="Carbon offset amount in kilograms"
                    onChange={(e) => setOffsetAmount(Number(e.target.value))}
                    className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[8px] text-emerald-300/40 font-mono mt-1">
                    <span>10 kg</span>
                    <span>500 kg</span>
                    <span>1000 kg</span>
                  </div>
                </div>

                <div className="border-t border-emerald-500/15 pt-3 mt-4 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-emerald-300/60">Your Balance:</span>
                    <span className="font-bold text-yellow-400 font-mono">{user?.points || 0} credits</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-emerald-300/60">Credits Cost:</span>
                    <span className={`font-bold font-mono ${user?.points < creditsRequired ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                      {creditsRequired} credits
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={offsetting || user?.points < creditsRequired}
                  className="w-full mt-2 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 disabled:opacity-40 disabled:hover:from-emerald-500 disabled:hover:to-green-600 text-white font-bold rounded-xl shadow-lg border border-emerald-400/20 text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {offsetting ? 'Retiring & Certifying...' : 'Purchase Offset Certificate'} <ArrowRight className="h-4 w-4" />
                </button>
                
                {user?.points < creditsRequired && (
                  <p className="text-[10px] text-red-400/80 text-center font-medium leading-relaxed">
                    ⚠️ You do not have enough Eco Credits to fund this offset level. Log habits or calculators to accumulate points.
                  </p>
                )}
              </form>
            ) : (
              <p className="text-center py-8 text-emerald-300/40 text-xs">
                Select a conservation project to view checkout specifications.
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Issuance Ledger Ledger Registry */}
      <div className="glass-panel rounded-3xl p-6 border border-emerald-500/15">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-outfit font-bold text-base text-emerald-100 flex items-center gap-1.5">
            <FileText className="h-5 w-5 text-emerald-400" /> Active Carbon Certificate Registry
          </h4>
          <span className="text-[9px] text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full font-mono">
            VERIFIABLE AUDITS ACTIVE
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[11px] text-emerald-300/70 border-collapse">
            <thead>
              <tr className="border-b border-emerald-500/10 text-left text-emerald-300 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Certificate ID</th>
                <th className="py-2.5 px-3">Retirement Project</th>
                <th className="py-2.5 px-3 text-right">Credits Debited</th>
                <th className="py-2.5 px-3 text-right">Mitigated Weight</th>
                <th className="py-2.5 px-3">Issuance Date</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/5">
              {certificates.map((cert) => (
                <tr key={cert.id} className="hover:bg-emerald-500/5 transition-all">
                  <td className="py-3 px-3 font-bold font-mono text-emerald-100">{cert.id}</td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-emerald-100">{cert.project_name}</p>
                    <p className="text-[9px] text-emerald-500">{cert.project_category}</p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-yellow-400">{cert.credits_spent} pts</td>
                  <td className="py-3 px-3 text-right font-bold font-mono text-emerald-400">{cert.amount_kg} kg CO₂</td>
                  <td className="py-3 px-3 font-mono">{new Date(cert.created_at).toLocaleDateString()}</td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setActiveCertificate(cert)}
                      className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-300 rounded font-bold transition-all text-[10px]"
                    >
                      View Certificate
                    </button>
                  </td>
                </tr>
              ))}
              {certificates.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-emerald-300/40 text-xs">
                    No carbon offsets currently retired under this profile.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Certificate Modal */}
      {activeCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setActiveCertificate(null)} />
          
          <div className="w-full max-w-2xl glass-panel border border-emerald-400/40 shadow-2xl rounded-3xl p-8 relative z-10 flex flex-col justify-between overflow-hidden text-center select-none print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
            {/* Ambient glows */}
            <div className="absolute -top-20 -left-20 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            
            {/* Close Button */}
            <button
              onClick={() => setActiveCertificate(null)}
              aria-label="Close certificate modal"
              className="absolute top-4 right-4 p-1.5 text-foreground/40 hover:text-foreground hover:bg-emerald-500/10 rounded-full transition-all print:hidden"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Certificate Border Frame */}
            <div className="border-2 border-emerald-500/25 rounded-2xl p-6 sm:p-8 space-y-6 print:border-emerald-500">
              
              <div className="flex flex-col items-center space-y-2">
                <div className="p-3.5 bg-emerald-500/10 rounded-full border border-emerald-500/30 text-emerald-400 flex justify-center items-center">
                  <Leaf className="h-8 w-8 text-emerald-400 fill-emerald-500/10" />
                </div>
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">
                  EcoPulse AI Carbon Registry
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-outfit font-black text-xl sm:text-2xl text-foreground tracking-tight uppercase">
                  Certificate of Carbon Retirement
                </h3>
                <p className="text-xs text-foreground/50 italic leading-relaxed">
                  This document officially certifies the permanent retirement and decommissioning of carbon credits.
                </p>
              </div>

              <div className="py-4 border-y border-emerald-500/10 space-y-1 print:border-emerald-500/20">
                <p className="text-[10px] uppercase font-bold text-emerald-500/60 tracking-wider">Presented to</p>
                <p className="text-xl sm:text-2xl font-black font-outfit text-foreground">{activeCertificate.recipient_name}</p>
                <p className="text-xs text-foreground/70 font-light mt-1">
                  for successfully retiring carbon dioxide emissions through high-fidelity ecological offsets.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-2 text-left">
                <div className="space-y-1">
                  <p className="text-[9px] uppercase font-bold text-emerald-500/60 tracking-wider">PROJECT CREDITS RETIRED</p>
                  <p className="text-sm font-bold text-foreground truncate">{activeCertificate.project_name}</p>
                  <p className="text-[9px] text-foreground/50">{activeCertificate.project_category}</p>
                </div>
                
                <div className="space-y-1 text-right">
                  <p className="text-[9px] uppercase font-bold text-emerald-500/60 tracking-wider">CARBON RETIRED WEIGHT</p>
                  <p className="text-base sm:text-lg font-black font-outfit text-emerald-400">{activeCertificate.amount_kg} kg CO₂</p>
                  <p className="text-[9px] text-foreground/50">Equivalency verified under EPA benchmarks</p>
                </div>
              </div>

              {/* Bottom Metadata & Signatures */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-emerald-500/10 items-end print:border-emerald-500/20">
                <div className="text-left font-mono text-[9px] text-foreground/50 space-y-0.5">
                  <p>CERTIFICATE ID: <span className="font-bold text-foreground">{activeCertificate.id}</span></p>
                  <p>REGISTRY HASH: <span className="font-bold text-foreground">{activeCertificate.certificate_hash}</span></p>
                  <p>ISSUED ON: <span className="font-bold text-foreground">{new Date(activeCertificate.created_at).toLocaleString()}</span></p>
                </div>
                
                <div className="text-right flex flex-col items-end">
                  {/* Signature representation */}
                  <div className="font-serif italic text-emerald-400 text-sm border-b border-emerald-500/20 pb-0.5 pr-2">
                    EcoPulse Board
                  </div>
                  <p className="text-[8px] font-bold text-emerald-500 uppercase tracking-wider mt-1">Registry Authority</p>
                </div>
              </div>

            </div>

            {/* Modal Controls */}
            <div className="flex gap-3 mt-6 justify-center print:hidden">
              <button
                onClick={handlePrintCertificate}
                className="px-5 py-2.5 bg-emerald-950/45 hover:bg-emerald-500/15 border border-emerald-500/35 rounded-xl font-bold text-emerald-300 text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4" /> Print Certificate
              </button>
              
              <button
                onClick={() => setActiveCertificate(null)}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl shadow-lg border border-emerald-400/20 text-xs font-bold transition-all cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
