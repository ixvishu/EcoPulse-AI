'use client';

import React, { useState } from 'react';
import { Plane, Car, Lightbulb, Salad, ShoppingBag, Trash2, ArrowRight, ArrowLeft, RefreshCw, Trophy, Flame } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { mockDB } from '@/lib/supabase';

interface CalculatorProps {
  onDataAdded: () => void;
  user: any;
  updateUserPoints: (points: number) => void;
}

export default function Calculator({ onDataAdded, user, updateUserPoints }: CalculatorProps) {
  const [step, setStep] = useState(1);
  
  // Question states
  const [carType, setCarType] = useState('petrol'); // petrol, diesel, electric, none
  const [carKm, setCarKm] = useState(250); // weekly
  const [publicHours, setPublicHours] = useState(5); // weekly
  const [flights, setFlights] = useState(2); // yearly

  const [electricity, setElectricity] = useState(250); // monthly kWh
  const [renewable, setRenewable] = useState(20); // % renewable
  const [gas, setGas] = useState(30); // monthly therms

  const [diet, setDiet] = useState('meat'); // vegan, vegetarian, balanced, meat
  const [meatServings, setMeatServings] = useState(5); // weekly

  const [onlineShopping, setOnlineShopping] = useState(4); // monthly orders
  const [clothes, setClothes] = useState(2); // monthly items
  const [electronics, setElectronics] = useState(1); // yearly

  const [recycling, setRecycling] = useState('partial'); // none, partial, full
  const [plasticUse, setPlasticUse] = useState('medium'); // low, medium, high

  const [results, setResults] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const calculateFootprint = () => {
    // Standard GHG calculations (kg CO2 equivalent)
    // 1. Transportation
    let transFactor = 0.20; // petrol
    if (carType === 'diesel') transFactor = 0.22;
    if (carType === 'electric') transFactor = 0.05;
    if (carType === 'none') transFactor = 0;
    
    const carCO2 = carKm * 52 * transFactor; // annual
    const publicCO2 = publicHours * 52 * 0.08; // annual (avg bus/train)
    const flightCO2 = flights * 900; // avg flight is 900kg CO2

    // 2. Energy
    // Avg grid emission 0.38 kg/kWh. Offset by renewable %
    const gridEmissions = electricity * 12 * 0.38 * (1 - renewable / 100);
    const gasEmissions = gas * 12 * 5.3; // avg gas emissions 5.3kg/therm

    // 3. Food
    let foodFactor = 2500; // heavy meat eater annual base
    if (diet === 'vegan') foodFactor = 900;
    if (diet === 'vegetarian') foodFactor = 1200;
    if (diet === 'balanced') foodFactor = 1800;
    // factor in meat servings
    const foodCO2 = foodFactor + (meatServings * 52 * 1.5);

    // 4. Shopping
    const shoppingCO2 = (onlineShopping * 12 * 8) + (clothes * 12 * 15) + (electronics * 80);

    // 5. Waste
    let wasteBase = 500; // annual base waste
    if (recycling === 'full') wasteBase -= 200;
    if (recycling === 'partial') wasteBase -= 100;
    if (plasticUse === 'low') wasteBase -= 100;
    if (plasticUse === 'high') wasteBase += 150;
    const wasteCO2 = Math.max(100, wasteBase);

    // Totals
    const annualTotal = Math.round(carCO2 + publicCO2 + flightCO2 + gridEmissions + gasEmissions + foodCO2 + shoppingCO2 + wasteCO2);
    const monthlyTotal = Math.round(annualTotal / 12);
    
    // Environmental score: 100 is best, 0 is worst (avg human is 16,000kg/yr)
    // Score matches how far below average the user is
    const targetAvg = 16000;
    const envScore = Math.min(100, Math.max(10, Math.round(((targetAvg - annualTotal) / targetAvg) * 100)));

    const breakdown = [
      { name: 'Transport', value: Math.round(carCO2 + publicCO2 + flightCO2), color: '#34d399' },
      { name: 'Energy', value: Math.round(gridEmissions + gasEmissions), color: '#60a5fa' },
      { name: 'Food', value: Math.round(foodCO2), color: '#f87171' },
      { name: 'Shopping', value: Math.round(shoppingCO2), color: '#fbbf24' },
      { name: 'Waste', value: Math.round(wasteCO2), color: '#a78bfa' },
    ];

    setResults({
      annualTotal,
      monthlyTotal,
      envScore,
      breakdown,
    });
  };

  const handleSaveResult = () => {
    if (!results) return;
    setSaving(true);

    setTimeout(() => {
      // Save to mock database
      const transportSum = results.breakdown[0].value;
      const energySum = results.breakdown[1].value;
      const foodSum = results.breakdown[2].value;
      const shoppingSum = results.breakdown[3].value;
      const wasteSum = results.breakdown[4].value;

      mockDB.addCarbonData({
        month: new Date().toLocaleString('default', { month: 'short' }),
        year: 2026,
        footprint_score: results.annualTotal,
        transportation: transportSum,
        energy: energySum,
        food: foodSum,
        shopping: shoppingSum,
        waste: wasteSum,
      });

      // Reward points for calculating
      updateUserPoints(50);
      mockDB.addNotification(
        'Footprint Saved!',
        `Your annual footprint is ${results.annualTotal} kg CO₂. You earned 50 credits!`,
        'challenge'
      );

      setSaving(false);
      onDataAdded();
      setStep(6); // Success view
    }, 1500);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                <Car className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-outfit font-bold text-lg text-emerald-100">Transportation Footprint</h4>
                <p className="text-xs text-emerald-300/60">Analyze emissions from cars, public transit, and air travel.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-2">Primary Vehicle Fuel Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'petrol', label: 'Petrol' },
                    { id: 'diesel', label: 'Diesel' },
                    { id: 'electric', label: 'Electric' },
                    { id: 'none', label: 'No Car' },
                  ].map((x) => (
                    <button
                      key={x.id}
                      onClick={() => setCarType(x.id)}
                      className={`py-3 rounded-xl border text-xs font-semibold transition-all ${
                        carType === x.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/10'
                          : 'bg-emerald-950/45 border-emerald-500/10 hover:border-emerald-500/30 text-emerald-100/70'
                      }`}
                    >
                      {x.label}
                    </button>
                  ))}
                </div>
              </div>

              {carType !== 'none' && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                    <span>WEEKLY DRIVING DISTANCE</span>
                    <span className="font-bold text-emerald-400">{carKm} km</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    step="50"
                    value={carKm}
                    aria-label="Weekly driving distance in kilometers"
                    onChange={(e) => setCarKm(Number(e.target.value))}
                    className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>WEEKLY PUBLIC TRANSIT (BUS, TRAIN, SUBWAY)</span>
                  <span className="font-bold text-emerald-400">{publicHours} hours</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  value={publicHours}
                  aria-label="Weekly public transit hours"
                  onChange={(e) => setPublicHours(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>FLIGHTS TAKEN PER YEAR (SHORT & LONG HAUL)</span>
                  <span className="font-bold text-emerald-400">{flights} flights</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={flights}
                  aria-label="Flights taken per year"
                  onChange={(e) => setFlights(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                <Lightbulb className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-outfit font-bold text-lg text-emerald-100">Household Energy</h4>
                <p className="text-xs text-emerald-300/60">Analyze energy bills, gas consumption, and clean energy offsets.</p>
              </div>
            </div>            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>MONTHLY ELECTRICITY USAGE</span>
                  <span className="font-bold text-emerald-400">{electricity} kWh</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="25"
                  value={electricity}
                  aria-label="Monthly electricity usage in kilowatt hours"
                  onChange={(e) => setElectricity(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>RENEWABLE ENERGY SOURCE RATIO</span>
                  <span className="font-bold text-emerald-400">{renewable} %</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={renewable}
                  aria-label="Renewable energy sources percentage ratio"
                  onChange={(e) => setRenewable(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>MONTHLY HEATING GAS USAGE</span>
                  <span className="font-bold text-emerald-400">{gas} therms</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  step="5"
                  value={gas}
                  aria-label="Monthly utility heating gas usage in therms"
                  onChange={(e) => setGas(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                <Salad className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-outfit font-bold text-lg text-emerald-100">Food & Diet</h4>
                <p className="text-xs text-emerald-300/60">Dietary carbon footprint accounts for roughly 20% of your total emissions.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-2">Primary Diet Lifestyle</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'vegan', label: 'Vegan', desc: 'No animal products' },
                    { id: 'vegetarian', label: 'Vegetarian', desc: 'Dairy/eggs, no meat' },
                    { id: 'balanced', label: 'Balanced', desc: 'Light poultry/fish' },
                    { id: 'meat', label: 'Meat-Heavy', desc: 'Red meat multiple times a week' },
                  ].map((x) => (
                    <button
                      key={x.id}
                      onClick={() => setDiet(x.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        diet === x.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/10'
                          : 'bg-emerald-950/45 border-emerald-500/10 hover:border-emerald-500/30 text-emerald-100/70'
                      }`}
                    >
                      <p className="text-xs font-bold">{x.label}</p>
                      <p className="text-[10px] text-emerald-300/50 font-normal mt-0.5">{x.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {diet !== 'vegan' && diet !== 'vegetarian' && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                    <span>MEAT/DAIRY SERVINGS PER WEEK</span>
                    <span className="font-bold text-emerald-400">{meatServings} meals</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    step="1"
                    value={meatServings}
                    aria-label="Weekly meat and dairy servings count"
                    onChange={(e) => setMeatServings(Number(e.target.value))}
                    className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>
              )}
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-outfit font-bold text-lg text-emerald-100">Shopping & Consumption</h4>
                <p className="text-xs text-emerald-300/60">Manufacturing and shipping products generates embedded carbon.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>ONLINE ORDERS SHIPPED (MONTHLY)</span>
                  <span className="font-bold text-emerald-400">{onlineShopping} orders</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  value={onlineShopping}
                  aria-label="Monthly online shipping packages count"
                  onChange={(e) => setOnlineShopping(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>CLOTHES & APPAREL BOUGHT (MONTHLY)</span>
                  <span className="font-bold text-emerald-400">{clothes} items</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={clothes}
                  aria-label="Monthly clothes items purchased"
                  onChange={(e) => setClothes(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-2">
                  <span>NEW ELECTRONIC GADGETS BOUGHT (ANNUALLY)</span>
                  <span className="font-bold text-emerald-400">{electronics} devices</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={electronics}
                  aria-label="Yearly new electronic devices purchased"
                  onChange={(e) => setElectronics(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-950/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-outfit font-bold text-lg text-emerald-100">Waste & Recycling</h4>
                <p className="text-xs text-emerald-300/60">Mitigate organic waste methane releases by sorting garbage.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-2">Recycling Sort Habits</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'none', label: 'No Recycling' },
                    { id: 'partial', label: 'Paper & Metal' },
                    { id: 'full', label: 'Compost & Sort' },
                  ].map((x) => (
                    <button
                      key={x.id}
                      onClick={() => setRecycling(x.id)}
                      className={`py-3 rounded-xl border text-xs font-semibold transition-all ${
                        recycling === x.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/10'
                          : 'bg-emerald-950/45 border-emerald-500/10 hover:border-emerald-500/30 text-emerald-100/70'
                      }`}
                    >
                      {x.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-2">Single-Use Plastic Consumption</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'low', label: 'Eco Minimalist' },
                    { id: 'medium', label: 'Average' },
                    { id: 'high', label: 'Frequent' },
                  ].map((x) => (
                    <button
                      key={x.id}
                      onClick={() => setPlasticUse(x.id)}
                      className={`py-3 rounded-xl border text-xs font-semibold transition-all ${
                        plasticUse === x.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/10'
                          : 'bg-emerald-950/45 border-emerald-500/10 hover:border-emerald-500/30 text-emerald-100/70'
                      }`}
                    >
                      {x.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    calculateFootprint();
                    setStep(6);
                  }}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold rounded-xl shadow-lg border border-emerald-400/20 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-95 transition-all text-sm cursor-pointer"
                >
                  Generate AI Footprint Report <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      case 6:
        if (!results) return null;
        return (
          <div className="space-y-6 animate-in zoom-in duration-300">
            <div className="text-center">
              <h4 className="font-outfit font-extrabold text-2xl text-emerald-100">Your Carbon Footprint Breakdown</h4>
              <p className="text-xs text-emerald-300/60 mt-1">Detailed evaluation based on your environmental habits.</p>
            </div>

            {/* Top Score Rings */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-emerald-950/45 p-4 rounded-2xl border border-emerald-500/15 text-center">
                <p className="text-[10px] uppercase font-bold text-emerald-300/60 tracking-wider">Annual Footprint</p>
                <p className="text-xl font-extrabold font-outfit text-emerald-400 mt-1">
                  {results.annualTotal.toLocaleString()} <span className="text-xs font-normal text-emerald-300">kg</span>
                </p>
                <p className="text-[9px] text-emerald-500 font-medium">CO₂ Equivalent</p>
              </div>

              <div className="bg-emerald-950/45 p-4 rounded-2xl border border-emerald-500/15 text-center">
                <p className="text-[10px] uppercase font-bold text-emerald-300/60 tracking-wider">Monthly Footprint</p>
                <p className="text-xl font-extrabold font-outfit text-emerald-400 mt-1">
                  {results.monthlyTotal.toLocaleString()} <span className="text-xs font-normal text-emerald-300">kg</span>
                </p>
                <p className="text-[9px] text-emerald-500 font-medium">CO₂ Equivalent</p>
              </div>

              <div className="bg-emerald-950/45 p-4 rounded-2xl border border-emerald-500/15 text-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-1 bg-yellow-500/20 rounded-bl-lg">
                  <Trophy className="h-3 w-3 text-yellow-400" />
                </div>
                <p className="text-[10px] uppercase font-bold text-emerald-300/60 tracking-wider">Eco Score</p>
                <p className="text-xl font-extrabold font-outfit text-yellow-400 mt-1">
                  {results.envScore} <span className="text-xs font-normal text-emerald-300">/ 100</span>
                </p>
                <p className="text-[9px] text-emerald-500 font-medium">Grade A Rating</p>
              </div>
            </div>

            {/* Recharts Pie Chart representation */}
            <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-4 flex flex-col items-center">
              <p className="text-xs font-bold text-emerald-300 mb-2 uppercase tracking-wide">Footprint Segment Distribution</p>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={results.breakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {results.breakdown.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'rgba(2, 44, 34, 0.9)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '12px' }}
                      labelStyle={{ color: '#fff' }}
                      itemStyle={{ color: '#a7f3d0' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#a7f3d0' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setResults(null);
                  setStep(1);
                }}
                className="flex-1 py-3 bg-emerald-950/50 hover:bg-emerald-500/10 border border-emerald-500/25 rounded-xl font-bold text-emerald-300 text-xs transition-all flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="h-4 w-4" /> Recalculate
              </button>

              <button
                onClick={handleSaveResult}
                disabled={saving}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold rounded-xl shadow-lg border border-emerald-400/20 text-xs transition-all flex items-center justify-center gap-1.5"
              >
                {saving ? 'Saving...' : 'Save & Track on Dashboard'} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        );

      case 7: // Calculator completed successfully view
        return (
          <div className="text-center py-8 space-y-4 animate-in zoom-in duration-300">
            <div className="inline-flex p-4 bg-emerald-500/20 rounded-full border border-emerald-500/30 text-emerald-400 mb-2">
              <Trophy className="h-10 w-10 animate-bounce" />
            </div>
            <h4 className="font-outfit font-extrabold text-2xl text-emerald-100">Calculated Successfully!</h4>
            <p className="text-sm text-emerald-300/70 max-w-sm mx-auto">
              Your calculations have been updated on your Dashboard. You earned <span className="font-bold text-yellow-400">+50 Points</span> for completing the survey.
            </p>
            <div className="pt-4">
              <button
                onClick={() => setStep(1)}
                className="px-6 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold transition-all"
              >
                Calculate Again
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15">
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />

      {step <= 5 && (
        <div className="flex items-center justify-between border-b border-emerald-500/10 pb-4 mb-5">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-1 rounded-full">
            Eco Calculator
          </span>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === step
                    ? 'w-6 bg-emerald-400'
                    : i < step
                      ? 'w-2 bg-emerald-600'
                      : 'w-2 bg-emerald-950 border border-emerald-500/20'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Render Current Step */}
      <div className="min-h-[290px] flex flex-col justify-between">
        <div className="py-2">{renderStep()}</div>

        {/* Wizard Footer Navigation */}
        {step <= 5 && (
          <div className="flex items-center justify-between border-t border-emerald-500/10 pt-4 mt-6">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="px-4 py-2 bg-emerald-950/40 hover:bg-emerald-500/10 disabled:opacity-30 border border-emerald-500/10 hover:border-emerald-500/35 text-emerald-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>

            {step < 5 ? (
              <button
                onClick={() => setStep(step + 1)}
                className="px-5 py-2 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <span className="text-[10px] text-emerald-400/50 font-bold uppercase tracking-wider">Ready to review</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
