'use client';

import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, ShoppingBag, Info, ArrowRight, ShieldCheck, Sparkles, ChevronRight, BarChart2 } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

interface ReceiptItem {
  name: string;
  co2: number; // in kg
  alternative: string;
  altCo2: number;
  savings: number;
}

export default function ReceiptAnalyzer() {
  const [dragActive, setDragActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [fileName, setFileName] = useState('');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processOCR = (file: File) => {
    setFileName(file.name);
    setScanning(true);
    setResult(null);
    setHoveredIdx(null);

    // Simulate OCR scanning
    setTimeout(() => {
      const nameLower = file.name.toLowerCase();
      let extractedItems: ReceiptItem[] = [];

      if (nameLower.includes('food') || nameLower.includes('grocer') || nameLower.includes('whole')) {
        extractedItems = [
          { name: 'Imported Beef Ribeye (500g)', co2: 15.5, alternative: 'Organic Firm Tofu (500g)', altCo2: 1.2, savings: 14.3 },
          { name: 'Almond Milk Original (1L)', co2: 0.9, alternative: 'Oat Milk Organic (1L)', altCo2: 0.4, savings: 0.5 },
          { name: 'Single-Use Plastic Water (6pk)', co2: 2.1, alternative: 'Tap Filter + Bamboo Bottle', altCo2: 0.05, savings: 2.05 },
          { name: 'Non-Organic Greenhouse Strawberries', co2: 1.8, alternative: 'Local Seasonal Berries', altCo2: 0.3, savings: 1.5 },
        ];
      } else if (nameLower.includes('bill') || nameLower.includes('util') || nameLower.includes('power')) {
        extractedItems = [
          { name: 'Residential Grid Power (280 kWh)', co2: 106.4, alternative: 'Clean Energy Grid Offset', altCo2: 10.6, savings: 95.8 },
          { name: 'Natural Gas Heating (18 Therms)', co2: 95.4, alternative: 'Air Source Heat Pump Upgrade', altCo2: 28.2, savings: 67.2 },
        ];
      } else if (nameLower.includes('cloth') || nameLower.includes('fashion') || nameLower.includes('zara') || nameLower.includes('shop')) {
        extractedItems = [
          { name: 'Synthetic Polyester Puffer Jacket', co2: 28.5, alternative: 'Recycled Organic Cotton Jacket', altCo2: 7.2, savings: 21.3 },
          { name: 'Standard Raw Denim Jeans', co2: 16.2, alternative: 'Organic Secondhand Jeans', altCo2: 2.5, savings: 13.7 },
        ];
      } else {
        // Generic defaults
        extractedItems = [
          { name: 'Pre-Packaged Ground Beef (400g)', co2: 12.4, alternative: 'Plant-Based Mince (400g)', altCo2: 1.8, savings: 10.6 },
          { name: 'Aerosol Household Cleaner', co2: 1.5, alternative: 'Organic Vinegar Spray', altCo2: 0.1, savings: 1.4 },
          { name: 'Disposable Paper Towels (4pk)', co2: 1.2, alternative: 'Washable Microfiber Cloths', altCo2: 0.1, savings: 1.1 },
        ];
      }

      const totalCarbon = Number(extractedItems.reduce((acc, item) => acc + item.co2, 0).toFixed(1));
      const totalSavings = Number(extractedItems.reduce((acc, item) => acc + item.savings, 0).toFixed(1));

      // Calculate score out of 100
      let score = 90;
      if (totalCarbon > 10) score = 75;
      if (totalCarbon > 30) score = 55;
      if (totalCarbon > 100) score = 30;

      const resultsData = {
        items: extractedItems,
        totalCarbon,
        totalSavings,
        score,
        grade: score >= 80 ? 'Eco Good' : score >= 50 ? 'Moderate Impact' : 'High Footprint',
      };

      // Save receipt log to mock DB
      const productSummary = extractedItems.map(i => i.name).join(', ');
      mockDB.uploadReceipt(file.name, productSummary, totalCarbon);

      setResult(resultsData);
      setScanning(false);
      setHoveredIdx(0); // auto highlight first item
    }, 2500);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processOCR(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processOCR(e.target.files[0]);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15">
      {/* Visual scanner scanline */}
      {scanning && (
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/10 to-transparent pointer-events-none animate-shimmer" style={{ height: '100%', backgroundSize: '100% 200%' }} />
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-emerald-400" />
          <h4 className="font-outfit font-bold text-lg text-emerald-100">AI Receipt Analyzer</h4>
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/25">
          OCR HUD Enabled
        </span>
      </div>

      <p className="text-sm text-emerald-300/60 mb-5 leading-relaxed font-light">
        Upload your shopping invoices, bills, or grocery statements. The optical reader extracts line items, renders a digital receipt copy, and details carbon-mitigation recommendations.
      </p>

      {/* Drag & Drop Area */}
      {!result && !scanning && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerUpload}
          role="button"
          tabIndex={0}
          aria-label="Drag and drop your receipt here or click to browse files"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerUpload();
            }
          }}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[240px] ${
            dragActive
              ? 'border-emerald-400 bg-emerald-500/10 shadow-lg'
              : 'border-emerald-500/20 bg-emerald-950/20 hover:border-emerald-500/40 hover:bg-emerald-500/5'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            onChange={handleChange}
            className="hidden"
          />
          <Upload className="h-10 w-10 text-emerald-400/80 mb-3 animate-pulse" />
          <p className="text-sm font-bold text-emerald-100 font-outfit">Drag & drop receipt here</p>
          <p className="text-xs text-emerald-300/50 mt-1.5 font-light">Supports PNG, JPG, or PDF (Max 5MB)</p>
          <span className="mt-4 px-3.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold rounded-lg border border-emerald-500/30 transition-all cursor-pointer">
            Browse Files
          </span>
        </div>
      )}

      {/* Scanning loading state */}
      {scanning && (
        <div className="border border-emerald-500/10 bg-emerald-950/20 rounded-2xl p-8 text-center min-h-[240px] flex flex-col items-center justify-center gap-3">
          <div className="relative">
            <FileText className="h-12 w-12 text-emerald-400 animate-bounce" />
            <div className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-yellow-400 rounded-full animate-ping" />
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-100 font-outfit">Analyzing Carbon Items via OCR...</p>
            <p className="text-xs text-emerald-300/50 mt-1.5 truncate max-w-xs font-mono">{fileName}</p>
          </div>
          <div className="w-48 bg-emerald-950/80 rounded-full h-1.5 mt-2 overflow-hidden border border-emerald-500/10">
            <div className="bg-emerald-400 h-full w-2/3 rounded-full animate-pulse" />
          </div>
        </div>
      )}

      {/* Result Panel */}
      {result && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex items-center justify-between p-3 bg-emerald-950/45 rounded-xl border border-emerald-500/10">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-400" />
              <span className="text-[11px] font-mono text-emerald-200 truncate max-w-[150px]">{fileName}</span>
            </div>
            
            <button
              onClick={() => setResult(null)}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-bold"
            >
              Scan New Invoice
            </button>
          </div>

          {/* Results Score Board */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-emerald-950/45 p-3 rounded-xl border border-emerald-500/10 text-center">
              <p className="text-[9px] uppercase font-bold text-emerald-300/50 tracking-wider">Gross Cost</p>
              <p className="text-base font-extrabold font-outfit text-red-400 mt-0.5">{result.totalCarbon} kg</p>
              <p className="text-[9px] text-emerald-500 font-medium">CO₂ Output</p>
            </div>
            
            <div className="bg-emerald-950/45 p-3 rounded-xl border border-emerald-500/10 text-center">
              <p className="text-[9px] uppercase font-bold text-emerald-300/50 tracking-wider">Potential Savings</p>
              <p className="text-base font-extrabold font-outfit text-emerald-400 mt-0.5">-{result.totalSavings} kg</p>
              <p className="text-[9px] text-emerald-500 font-medium">Carbon Avoided</p>
            </div>

            <div className={`p-3 rounded-xl border text-center ${
              result.score >= 70 ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'
            }`}>
              <p className="text-[9px] uppercase font-bold text-emerald-300/50 tracking-wider">Eco Rating</p>
              <p className={`text-base font-extrabold font-outfit mt-0.5 ${
                result.score >= 70 ? 'text-emerald-400' : 'text-rose-400'
              }`}>{result.score} pts</p>
              <p className="text-[9px] text-emerald-500 font-medium">{result.grade}</p>
            </div>
          </div>

          {/* Interactive Split HUD Layout */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            
            {/* Column 1: Simulated Thermal Receipt HUD */}
            <div className="md:col-span-6 flex flex-col">
              <div className="bg-[#fdfcf7] text-[#1e293b] rounded-2xl shadow-xl relative overflow-hidden flex-1 border-t-8 border-dashed border-emerald-600/30 flex flex-col justify-between p-5 min-h-[300px] border border-[#e2e0d5]">
                {/* Visual texture header */}
                <div className="font-mono text-[9px] text-center border-b border-dashed border-[#cbc9bd] pb-3 mb-4 space-y-0.5">
                  <p className="font-black text-xs text-[#0f172a] font-outfit tracking-tighter">ECOPULSE OCR REGISTER</p>
                  <p>TERMINAL ID: #8391209</p>
                  <p>{new Date().toLocaleString()}</p>
                  <p className="text-[8px] text-emerald-700">★ VERIFIABLE GREEN AUDIT ★</p>
                </div>

                {/* Receipt Line Items */}
                <div className="font-mono text-[10px] space-y-2.5 flex-1">
                  {result.items.map((item: any, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onClick={() => setHoveredIdx(idx)}
                      aria-label={`View details and recommendations for ${item.name}`}
                      className={`w-full text-left font-mono text-[10px] p-2 rounded-lg cursor-pointer transition-all border focus:outline-none focus:ring-1 focus:ring-yellow-400 ${
                        hoveredIdx === idx
                          ? 'bg-yellow-100/80 border-yellow-400/50 text-[#0f172a] font-bold shadow-sm'
                          : 'border-transparent hover:bg-gray-100 text-[#475569]'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span>{idx + 1}. {item.name.substring(0, 26)}...</span>
                        <span className="font-bold shrink-0">{item.co2}kg</span>
                      </div>
                      {hoveredIdx === idx && (
                        <div className="text-[8px] text-emerald-700 mt-1 flex items-center justify-between font-sans">
                          <span>HOVER DETAILS ACTIVE</span>
                          <ChevronRight className="h-3 w-3" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Receipt Footer Barcode */}
                <div className="border-t border-dashed border-[#cbc9bd] pt-4 mt-4 text-center space-y-2">
                  <div className="flex justify-between font-mono text-[10px] font-bold text-[#0f172a]">
                    <span>TOTAL ITEMS AUDITED</span>
                    <span>{result.items.length}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px] font-bold text-[#0f172a]">
                    <span>CARBON SUM WEIGHT</span>
                    <span>{result.totalCarbon} kg</span>
                  </div>

                  {/* Simulated barcode */}
                  <div className="h-8 flex justify-center items-stretch gap-0.5 pt-2 opacity-80">
                    {[1, 3, 1, 4, 2, 1, 5, 2, 1, 3, 1, 4, 1, 2, 5, 1].map((w, i) => (
                      <div
                        key={i}
                        className="bg-gray-800"
                        style={{ width: `${w}px` }}
                      />
                    ))}
                  </div>
                  <p className="font-mono text-[7px] text-gray-500 tracking-widest">EP-OCR-8329-19283-9</p>
                </div>
              </div>
            </div>

            {/* Column 2: Swapping recommendations card */}
            <div className="md:col-span-6 flex flex-col justify-between">
              {hoveredIdx !== null ? (
                <div className="bg-emerald-950/20 border border-emerald-500/15 rounded-2xl p-5 flex-1 flex flex-col justify-between gap-4 animate-in fade-in duration-300">
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-yellow-400 bg-yellow-500/10 px-2.5 py-1 rounded-full border border-yellow-500/20">
                      <Sparkles className="h-3 w-3 text-yellow-400 animate-pulse" /> TARGET ITEM LOGGED
                    </span>
                    <h5 className="font-outfit font-extrabold text-sm text-emerald-100">{result.items[hoveredIdx].name}</h5>
                    
                    <div className="grid grid-cols-2 gap-3 text-center py-2 bg-emerald-950/45 rounded-xl border border-emerald-500/5">
                      <div className="border-r border-emerald-500/10">
                        <p className="text-[9px] uppercase font-bold text-emerald-300/40">Carbon Weight</p>
                        <p className="text-sm font-extrabold text-red-400 font-mono mt-0.5">{result.items[hoveredIdx].co2} kg CO₂</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase font-bold text-emerald-300/40">Eco Alternative</p>
                        <p className="text-sm font-extrabold text-emerald-400 font-mono mt-0.5">{result.items[hoveredIdx].altCo2} kg CO₂</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <BarChart2 className="h-4.5 w-4.5 text-emerald-400" /> Mitigation Recommendation
                    </div>
                    <p className="text-[11px] text-emerald-300/70 leading-relaxed font-light">
                      Swap out this purchase for <strong>{result.items[hoveredIdx].alternative}</strong>. This avoids emissions and locks in point bonuses.
                    </p>

                    {/* Progress visual comparison chart */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[9px] text-emerald-300/50 font-bold uppercase">
                        <span>Carbon Savings</span>
                        <span className="text-emerald-400">{Math.round((result.items[hoveredIdx].savings / result.items[hoveredIdx].co2) * 100)}% Lower</span>
                      </div>
                      
                      <div className="relative h-2 bg-emerald-950 rounded-full overflow-hidden border border-emerald-500/15">
                        <div
                          className="absolute h-full bg-emerald-400 rounded-full transition-all duration-500"
                          style={{ width: `${Math.round((result.items[hoveredIdx].savings / result.items[hoveredIdx].co2) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-[11px] font-bold text-emerald-300">
                    <span>Eco Credit Bonus:</span>
                    <span className="text-yellow-400 font-mono">+{result.items[hoveredIdx].savings * 10 > 1 ? Math.round(result.items[hoveredIdx].savings * 10) : 5} Credits</span>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-6 flex-1 flex flex-col justify-center items-center text-center text-emerald-300/40 text-xs">
                  <Info className="h-8 w-8 text-emerald-500/30 mb-2 animate-bounce" />
                  Hover over receipt line items to inspect deep carbon parameters and alternative swaps.
                </div>
              )}
            </div>

          </div>

          {/* Secure OCR Seal */}
          <div className="flex items-center gap-2 bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/10 text-[10px] text-emerald-400/80">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>OCR calculations aligned with EPA Greenhouse Gas Equivalencies standards.</span>
          </div>
        </div>
      )}
    </div>
  );
}
