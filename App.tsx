import React, { useEffect, useState } from 'react';
import { fetchCocoaData } from './services/geminiService';
import { CocoaData } from './types';
import FactGraph from './components/FactGraph';
import BrandGrid from './components/BrandGrid';

const App: React.FC = () => {
  const [data, setData] = useState<CocoaData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initData = async () => {
      // Add a slight artificial delay for the loading animation to feel intentional
      // (and to prevent flickering if the API is instant)
      const start = Date.now();
      const result = await fetchCocoaData();
      const duration = Date.now() - start;
      
      if (duration < 1500) {
        await new Promise(resolve => setTimeout(resolve, 1500 - duration));
      }
      
      setData(result);
      setLoading(false);
    };

    initData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4">
        <div className="relative w-24 h-24">
           {/* Simple CSS Ripple/Pulse for "slick" feel */}
           <div className="absolute inset-0 bg-amber-600 rounded-full opacity-20 animate-ping"></div>
           <div className="absolute inset-4 bg-amber-800 rounded-full flex items-center justify-center shadow-lg animate-pulse">
             <span className="text-amber-100 text-xs font-bold">LOADING</span>
           </div>
        </div>
        <p className="mt-6 text-stone-500 font-light tracking-widest text-sm animate-pulse">EXTRACTING DATA...</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-amber-200 pb-20">
      
      {/* Hero Section */}
      <header className="relative w-full bg-[#2c1a12] text-white py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-500 to-transparent"></div>
        <div className="max-w-6xl mx-auto relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Child Labour in <br/>
            <span className="text-amber-500">Chocolate Production</span>
          </h1>
          <p className="text-lg md:text-xl text-stone-300 max-w-2xl mx-auto leading-relaxed">
            Chocolate brings joy to millions, but the reality for children in cocoa farms is a different story. 
            Explore the facts and check the brands you buy.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16 space-y-24">
        
        {/* Section 1: Facts & Graphs */}
        <section className="space-y-8 animate-[fadeIn_1s_ease-out]">
           <div className="flex items-center space-x-4 mb-8">
              <div className="h-px bg-stone-300 flex-1"></div>
              <h2 className="text-sm font-bold tracking-widest text-stone-400 uppercase">Current Landscape</h2>
              <div className="h-px bg-stone-300 flex-1"></div>
           </div>
           <FactGraph facts={data.facts} trends={data.trends} />
        </section>

        {/* Section 2: Interactive Brands */}
        <section className="animate-[slideUp_1s_ease-out_0.5s]">
           <div className="flex items-center space-x-4 mb-12">
              <div className="h-px bg-stone-300 flex-1"></div>
              <h2 className="text-sm font-bold tracking-widest text-stone-400 uppercase">Check Your Chocolate</h2>
              <div className="h-px bg-stone-300 flex-1"></div>
           </div>
           <BrandGrid brands={data.brands} />
        </section>

      </main>
    </div>
  );
};

export default App;