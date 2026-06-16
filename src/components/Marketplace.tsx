'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Sparkles, Star, Tag, Gift, CheckCircle } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

interface MarketplaceProps {
  user: any;
  onRedeemPoints: (points: number) => void;
}

export default function Marketplace({ user, onRedeemPoints }: MarketplaceProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    setProducts(mockDB.getMarketplace());
  }, []);

  const handleBuyProduct = (product: any) => {
    if (!user) {
      alert("Please sign in to buy items from the Green Marketplace.");
      return;
    }

    if (user.points < product.price_credits) {
      alert(`Insufficient Eco Credits!\n\nThis item costs ${product.price_credits} pts. You only have ${user.points} pts.`);
      return;
    }

    // Process buy
    onRedeemPoints(product.price_credits);
    mockDB.addNotification(
      'Redeemed Reward!',
      `Successfully purchased: "${product.name}" for ${product.price_credits} credits.`,
      'achievement'
    );
    alert(`Purchase Successful!\n\nYou redeemed: "${product.name}".\nCredits Debited: ${product.price_credits} pts.\nEstimated Carbon Offset: ${product.carbon_saved} kg CO₂ saved.`);
  };

  const categories = ['All', 'Lifestyle', 'Gadgets', 'Accessories'];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || p.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15">
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-emerald-400" />
          <h4 className="font-outfit font-bold text-lg text-emerald-100">Green Marketplace</h4>
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/25">
          Eco Rewards
        </span>
      </div>

      <p className="text-sm text-emerald-300/60 mb-5">
        Spend your earned Eco Credits on high-quality sustainable products. Doing so supports green manufacturers and offsets embedded industrial emissions.
      </p>

      {/* Filter controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-center mb-6">
        
        {/* Search */}
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-emerald-400/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search eco products..."
            className="w-full bg-emerald-950/45 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-emerald-400 focus:outline-none pl-10 pr-4 py-2.5 rounded-xl text-emerald-100 text-xs transition-all"
          />
        </div>

        {/* Categories toggler */}
        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                category === cat
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-emerald-950/45 border-emerald-500/10 text-emerald-100/70 hover:border-emerald-500/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Product Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredProducts.map((p) => (
          <div key={p.id} className="bg-emerald-950/30 border border-emerald-500/10 rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-emerald-500/25 transition-all">
            
            {/* Image */}
            <div className="relative h-44 w-full overflow-hidden bg-emerald-950/80">
              <img
                src={p.image_url}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
              />
              <span className="absolute top-3 left-3 flex items-center gap-1 text-[9px] font-bold text-emerald-300 bg-emerald-950/80 backdrop-blur-sm px-2 py-0.5 rounded border border-emerald-500/30">
                <Sparkles className="h-3 w-3 text-emerald-400" /> Save {p.carbon_saved}kg CO₂
              </span>
            </div>

            {/* Description & Purchase Button */}
            <div className="p-4 flex flex-col justify-between flex-1 gap-3">
              <div>
                <div className="flex justify-between items-start">
                  <h5 className="font-outfit font-bold text-sm text-emerald-100">{p.name}</h5>
                  <div className="flex items-center gap-0.5 shrink-0 text-yellow-400">
                    <Star className="h-3 w-3 fill-current" />
                    <span className="text-[10px] font-bold">{p.rating}</span>
                  </div>
                </div>
                
                <p className="text-[11px] text-emerald-300/60 mt-1.5 leading-relaxed">{p.description}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-emerald-500/5">
                <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/10">
                  <Tag className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-xs font-bold text-white">{p.price_credits} Credits</span>
                </div>

                <button
                  onClick={() => handleBuyProduct(p)}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl shadow-lg border border-emerald-400/20 hover:scale-105 active:scale-95 text-xs font-bold transition-all cursor-pointer"
                >
                  Redeem Rewards
                </button>
              </div>
            </div>

          </div>
        ))}

        {filteredProducts.length === 0 && (
          <div className="col-span-2 text-center py-12 text-emerald-300/40 text-sm">
            No eco items match your current query or category filters.
          </div>
        )}
      </div>

    </div>
  );
}
