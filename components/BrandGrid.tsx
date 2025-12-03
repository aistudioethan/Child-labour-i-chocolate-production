import React, { useState, useEffect } from 'react';
import { Brand, RiskLevel } from '../types';

interface BrandGridProps {
  brands: Brand[];
}

const getRiskColor = (level: RiskLevel) => {
  switch (level) {
    case RiskLevel.LOW: return 'bg-green-100 text-green-800 border-green-200';
    case RiskLevel.MEDIUM: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case RiskLevel.HIGH: return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
};

// Internal component to handle logo fallbacks
const BrandLogo: React.FC<{ website: string; name: string; logoUrl?: string }> = ({ website, name, logoUrl }) => {
  // Stages: 0: customUrl, 1: clearbit, 2: google, 3: text
  const [stage, setStage] = useState<number>(0);

  useEffect(() => {
    // Reset stage if props change
    setStage(0);
  }, [website, logoUrl]);

  const handleError = () => {
    setStage((prev) => prev + 1);
  };

  // Determine source based on stage
  let src: string | null = null;
  
  if (stage === 0) {
    if (logoUrl && logoUrl.length > 0) src = logoUrl;
    else {
      // Skip straight to Clearbit if no custom URL
      // We do this by effectively setting state immediately or logic branching
      // But inside render we can just proceed to next step logic
       src = `https://logo.clearbit.com/${website}?size=128`;
    }
  } else if (stage === 1) {
    // If we were trying custom URL and it failed, now try clearbit. 
    // If we skipped custom URL, we are technically already here logic-wise but state-wise...
    // Let's simplify:
    // If stage 0 failed (custom URL broken OR custom URL missing leading to immediate fail), we go to 1 (Clearbit)
    // Wait, the logic above in stage 0 tries custom URL if present. If not present, I want to try clearbit.
    // So if logoUrl is empty, we should treat stage 0 as "Try Clearbit".
    // Let's refine the logic:
    src = `https://logo.clearbit.com/${website}?size=128`;
  } else if (stage === 2) {
    // Google Favicon as last resort image
    src = `https://www.google.com/s2/favicons?domain=${website}&sz=256`;
  } else {
    // Text fallback
    src = null;
  }

  // Refined Logic for the 'src' value relative to props
  const getActiveSrc = () => {
      if (stage === 0) {
          if (logoUrl) return logoUrl;
          return `https://logo.clearbit.com/${website}?size=128`; 
      }
      if (stage === 1) {
          // If stage 0 was logoUrl, stage 1 is Clearbit.
          // If stage 0 was Clearbit (cause no logoUrl), stage 1 is Google.
          if (logoUrl) return `https://logo.clearbit.com/${website}?size=128`;
          return `https://www.google.com/s2/favicons?domain=${website}&sz=256`;
      }
      if (stage === 2) {
          if (logoUrl) return `https://www.google.com/s2/favicons?domain=${website}&sz=256`;
          return null;
      }
      return null;
  }

  const currentSrc = getActiveSrc();

  if (currentSrc === null) {
     return (
        <div className="w-full h-full bg-stone-100 flex items-center justify-center border-4 border-double border-stone-200 rounded-full p-2">
            <span className="text-stone-400 font-bold text-center text-xs uppercase tracking-widest">{name}</span>
        </div>
     );
  }

  return (
    <img 
        src={currentSrc} 
        alt={`${name} logo`}
        className="max-w-[80%] max-h-[80%] object-contain drop-shadow-sm mix-blend-multiply"
        onError={handleError}
    />
  );
};

const BrandGrid: React.FC<BrandGridProps> = ({ brands }) => {
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);

  const toggleBrand = (name: string) => {
    if (selectedBrand === name) {
      setSelectedBrand(null);
    } else {
      setSelectedBrand(name);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-stone-800 mb-3">The Chocolate Aisle</h2>
        <p className="text-stone-500 max-w-2xl mx-auto">
          Tap a brand to reveal their ethical standing. Are your favorites fighting against child labor or contributing to it?
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {brands.map((brand) => {
          const isSelected = selectedBrand === brand.name;
          
          return (
            <button
              key={brand.name}
              onClick={() => toggleBrand(brand.name)}
              className={`
                relative flex flex-col items-center text-left
                bg-white rounded-2xl p-6 
                transition-all duration-300 ease-in-out
                ${isSelected ? 'ring-4 ring-amber-100 shadow-xl scale-[1.02] z-10' : 'shadow-sm hover:shadow-md hover:scale-[1.01] border border-stone-100'}
              `}
            >
              <div className="w-full flex justify-between items-center mb-4">
                <span className="font-bold text-lg text-stone-800 truncate pr-2">{brand.name}</span>
                {!isSelected && (
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full bg-stone-100 text-stone-400">
                    Tap
                  </span>
                )}
              </div>

              {/* Logo Area */}
              <div className={`
                w-full h-32 rounded-xl bg-white 
                flex items-center justify-center mb-4 overflow-hidden relative
                ${isSelected ? 'bg-stone-50' : 'bg-white'}
              `}>
                  <BrandLogo website={brand.website} name={brand.name} logoUrl={brand.logoUrl} />
              </div>

              {/* Revealed Content */}
              <div className={`
                w-full overflow-hidden transition-all duration-500 ease-in-out
                ${isSelected ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'}
              `}>
                <div className="pt-2 border-t border-stone-200">
                  <div className="flex items-center justify-between mb-2 mt-2">
                    <span className="text-sm text-stone-500">Risk Level</span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getRiskColor(brand.riskLevel)}`}>
                      {brand.riskLevel}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-stone-500">Ethical Score</span>
                    <span className={`text-xl font-black ${getScoreColor(brand.ethicalScore)}`}>
                      {brand.ethicalScore}<span className="text-xs text-stone-400 font-normal">/100</span>
                    </span>
                  </div>

                  <p className="text-sm text-stone-600 leading-snug">
                    {brand.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BrandGrid;