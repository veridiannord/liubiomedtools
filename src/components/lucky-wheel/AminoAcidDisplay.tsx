import React from 'react';
import { useState, useEffect } from 'react';
import { Sparkles, Star, Leaf } from 'lucide-react';
import { AminoAcid } from '../../types';
import { aminoAcidContentData } from '../../data/aminoAcidContent';

interface AminoAcidDisplayProps {
  aminoAcids: AminoAcid[];
  finalAminoAcid: AminoAcid | null;
  onCentralEyeClick: () => void;
  selectedCodon: string;
}

const AminoAcidDisplay: React.FC<AminoAcidDisplayProps> = ({ 
  aminoAcids, 
  finalAminoAcid,
  onCentralEyeClick,
  selectedCodon
}) => {
  const [showMainCard, setShowMainCard] = useState(false);
  const [showFoodCard, setShowFoodCard] = useState(false);

  useEffect(() => {
    if (finalAminoAcid) {
      // Reset states first
      setShowMainCard(false);
      setShowFoodCard(false);
      
      // Show main card immediately
      setShowMainCard(true);
      
      // Show food card with slight stagger
      const foodCardTimer = setTimeout(() => {
        setShowFoodCard(true);
      }, 300);
      
      return () => {
        clearTimeout(foodCardTimer);
      };
    } else {
      // Reset when no final amino acid
      setShowMainCard(false);
      setShowFoodCard(false);
    }
  }, [finalAminoAcid]);

  const aminoContent = finalAminoAcid ? aminoAcidContentData[finalAminoAcid.abbreviation] : null;

  return (
    <div className="h-full" style={{ marginTop: '-60px' }}>
      <div className="relative bg-gradient-to-br from-purple-900/40 via-indigo-900/30 to-slate-800/40 backdrop-blur-xl rounded-2xl shadow-2xl border border-purple-500/20 p-6 h-full">
        {/* Magical glow effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/10 via-cyan-500/10 to-pink-500/10 blur-xl"></div>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-transparent via-white/5 to-transparent"></div>
        
        <div className="relative z-10 h-full flex flex-col">
        {!finalAminoAcid && (
          <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-6 text-center flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-cyan-400 mr-2" />
            Sacred Molecules
          </h2>
        )}

        {finalAminoAcid && showMainCard && (
          <>
          <div className="mb-8 p-6 bg-gradient-to-r from-purple-600/80 via-pink-600/80 to-cyan-600/80 rounded-xl text-white text-center relative overflow-hidden border border-white/20 backdrop-blur-sm transform transition-all duration-1000 ease-out translate-y-0 opacity-100" 
               style={{ 
                 animation: 'slideInFromTop 1s ease-out forwards',
                 transform: 'translateY(-32px)',
                 opacity: '0'
               }}>
            {/* Magical sparkle effects */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-pink-400/20 to-cyan-400/20 animate-pulse"></div>
            {[...Array(6)].map((_, i) => (
              <Star
                key={i}
                className="absolute w-4 h-4 text-white/40 animate-pulse"
                style={{
                  left: `${20 + i * 15}%`,
                  top: `${10 + (i % 2) * 70}%`,
                  animationDelay: `${i * 0.5}s`,
                }}
              />
            ))}
            
            <div className="relative z-10">
            <h3 className="text-xl font-bold mb-3 flex items-center justify-center">
              <Sparkles className="w-5 h-5 mr-2 animate-spin" />
              Your Daily Lucky Amino Acid!
              <Sparkles className="w-5 h-5 ml-2 animate-spin" />
            </h3>
            <div className="text-4xl font-bold mb-3 text-shadow-lg">{finalAminoAcid.abbreviation}</div>
            <div className="text-sm mb-4 opacity-90 bg-white/20 rounded-full px-3 py-1 inline-block">
              Sacred Codon: {selectedCodon}
            </div>
            <div className="text-base mb-4 opacity-90 leading-relaxed px-2 text-center">
              {aminoContent?.intro}
            </div>
            </div>
          </div>
          
          {/* Detailed amino acid content */}
          {aminoContent && showFoodCard && (
            <div className="space-y-6 transition-all duration-1000 ease-out" 
                 style={{ 
                   animation: 'slideInFromBottom 1s ease-out forwards',
                   transform: 'translateY(32px)',
                   opacity: '0'
                 }}>
              {/* Food sources */}
              <div className="p-4 bg-gradient-to-br from-emerald-900/40 via-teal-900/30 to-slate-800/40 backdrop-blur-sm rounded-xl border border-emerald-500/20">
                <h4 className="text-lg font-semibold text-emerald-300 mb-4 flex items-center">
                  <Leaf className="w-5 h-5 mr-2" />
                  Food Sources
                </h4>
                <div className="space-y-1">
                  {aminoContent.foods.map((food, index) => (
                    <div key={index} className="text-emerald-100/80 text-sm leading-relaxed">
                      • {food}
                    </div>
                  ))}
                </div>
                
                {/* Fortune message */}
                <div className="mt-6 pt-4 border-t border-emerald-500/20">
                  <div className="text-emerald-200/90 italic leading-relaxed text-center">
                    "{aminoContent.message}"
                  </div>
                </div>
              </div>
            </div>
          )}
          </>
        )}

        {selectedCodon && !finalAminoAcid && (
          <div className="mb-6 p-4 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-400/30 rounded-xl backdrop-blur-sm">
            <div className="text-center text-amber-200">
              <div className="font-medium text-lg"> ! Stop Codon ! : {selectedCodon}</div>
              <div className="text-base mt-1 text-amber-300/80">
                {selectedCodon === 'UAA' || selectedCodon === 'UAG' || selectedCodon === 'UGA' 
                  ? 'In the language of life, these three signals don\'t add an amino acid—they invite the release factor, end the line, and let the finished protein fold. It\'s a clean, necessary pause: completion over continuation, integration over acquisition. When the Stop Codon turns up, there is no "lucky amino acid" for today—no special food doorway to amplify fortune. Honor the full stop: finish what\'s on your plate (and your to-do list), tidy loose ends, breathe.'
                  : 'The cosmic filter is revealing your destiny...'}
              </div>
              {(selectedCodon === 'UAA' || selectedCodon === 'UAG' || selectedCodon === 'UGA') && (
                <div className="text-base mt-3 text-amber-300/70 italic">
                  ( PS: Genome's bouncer suggests you don't buy a lottery ticket today~ )
                </div>
              )}
            </div>
          </div>
        )}

        {!finalAminoAcid && (
          <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-4 gap-2 flex-1">
            {aminoAcids.map((acid) => {
              const isSelected = finalAminoAcid?.abbreviation === acid.abbreviation;
              const isFiltered = !aminoAcids.includes(acid);
              
              return (
                <div
                  key={acid.abbreviation}
                  className={`p-2 rounded-lg border transition-all duration-700 transform hover:scale-105 relative overflow-hidden group ${
                    isSelected
                      ? 'bg-gradient-to-br from-purple-600/60 via-pink-600/50 to-cyan-600/40 border-purple-400/70 shadow-2xl shadow-purple-500/50 scale-105 animate-pulse'
                      : isFiltered
                        ? 'bg-slate-800/30 border-slate-600/30 opacity-40'
                        : 'bg-gradient-to-br from-indigo-900/40 via-purple-900/35 to-slate-800/30 border-indigo-500/30 hover:border-purple-400/60 backdrop-blur-sm hover:shadow-xl hover:shadow-purple-500/20'
                  }`}
                >
                  {/* Magical shimmer effect */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-pulse"></div>
                  </div>
                  
                  {/* Floating sparkles for selected cards */}
                  {isSelected && (
                    <>
                      <div className="absolute top-1 left-1 w-1 h-1 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                      <div className="absolute top-1 right-1 w-1 h-1 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
                      <div className="absolute bottom-1 left-1 w-1 h-1 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '1s' }}></div>
                      <div className="absolute bottom-1 right-1 w-1 h-1 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '1.5s' }}></div>
                    </>
                  )}
                  
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-purple-500/20 via-pink-500/15 to-cyan-500/20 blur-sm"></div>
                  
                  {isSelected && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-pink-400/15 to-cyan-400/20 animate-pulse"></div>
                  )}
                  <div className="relative z-10">
                  <div className={`font-bold text-xl ${
                    isSelected 
                      ? 'text-white drop-shadow-lg' 
                      : isFiltered 
                        ? 'text-slate-400' 
                        : 'text-cyan-300 group-hover:text-cyan-200 transition-colors duration-500'
                  } italic`}>
                    {acid.abbreviation}
                  </div>
                  <div className={`text-sm mb-1 leading-tight break-words ${
                    isSelected 
                      ? 'text-purple-100 drop-shadow-md' 
                      : isFiltered 
                        ? 'text-slate-500' 
                        : 'text-purple-200 group-hover:text-purple-100 transition-colors duration-500 font-semibold'
                  }`}>
                    {acid.name}
                  </div>
                  <div className={`text-xs leading-tight break-words ${
                    isSelected 
                      ? 'text-purple-200/90 drop-shadow-sm' 
                      : isFiltered 
                        ? 'text-slate-600' 
                        : 'text-purple-300/70 group-hover:text-purple-200/80 transition-colors duration-500'
                  }`}>
                    {acid.codons.join(', ')}
                  </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!finalAminoAcid && aminoAcids.length === 0 && selectedCodon && (
          <div className="text-center text-purple-300/80 mt-8">
            <div className="text-lg font-medium">The cosmic void speaks</div>
            <div className="text-sm mt-2 text-purple-400/60">
              {selectedCodon === 'UAA' || selectedCodon === 'UAG' || selectedCodon === 'UGA' 
                ? 'This sacred codon marks the completion of the protein journey.'
                : 'This mystical combination transcends the known realm.'}
            </div>
          </div>
        )}

        </div>
      </div>
    </div>
  );
};

export default AminoAcidDisplay;