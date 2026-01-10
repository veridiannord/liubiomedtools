import React from 'react';
import { useWheelSpin } from '../hooks/useWheelSpin';
import SpinningWheel from '../components/lucky-wheel/SpinningWheel';
import AminoAcidDisplay from '../components/lucky-wheel/AminoAcidDisplay';
import ControlPanel from '../components/lucky-wheel/ControlPanel';

const LuckyWheelPage = () => {
  const { 
    wheels, 
    spinState, 
    filteredAminoAcids, 
    startSpin, 
    reset,
    handleCentralEyeClick
  } = useWheelSpin();

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900">
      {/* Animated starfield background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-yellow-400 rounded-full opacity-100"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${5 + Math.random() * 6}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>
      
      {/* Floating mystical orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-32 h-32 rounded-full opacity-10 animate-pulse"
            style={{
              background: `radial-gradient(circle, ${
                ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'][i % 5]
              }, transparent)`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`,
              animationDuration: `${4 + Math.random() * 4}s`,
              filter: 'blur(20px)',
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <ControlPanel
            selectedCodon={spinState.selectedCodon}
          />
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Left side - Spinning Wheel */}
          <div className="order-1 lg:order-1">
            <div>
              <SpinningWheel
                wheels={wheels}
                currentLayer={spinState.currentLayer}
                spinState={spinState}
                onCentralEyeClick={handleCentralEyeClick}
              />
            </div>
          </div>

          {/* Right side - Amino Acid Display */}
          <div className="order-2 lg:order-2">
            <AminoAcidDisplay
              aminoAcids={filteredAminoAcids}
              finalAminoAcid={spinState.finalAminoAcid}
              selectedCodon={spinState.selectedCodon}
              onCentralEyeClick={handleCentralEyeClick}
            />
          </div>
        </div>
      </div>

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes slideInFromTop {
          from {
            transform: translateY(-32px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes slideInFromBottom {
          from {
            transform: translateY(32px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default LuckyWheelPage;