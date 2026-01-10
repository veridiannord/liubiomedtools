import React from 'react';
import { WheelLayer, Nucleotide } from '../../types';
import { nucleotides } from '../../data/codonData';

// Zodiac symbols data
const zodiacSymbols = [
  { name: 'Aries', symbol: '♈︎' },
  { name: 'Taurus', symbol: '♉︎' },
  { name: 'Gemini', symbol: '♊︎' },
  { name: 'Cancer', symbol: '♋︎' },
  { name: 'Leo', symbol: '♌︎' },
  { name: 'Virgo', symbol: '♍︎' },
  { name: 'Libra', symbol: '♎︎' },
  { name: 'Scorpio', symbol: '♏︎' },
  { name: 'Sagittarius', symbol: '♐︎' },
  { name: 'Capricorn', symbol: '♑︎' },
  { name: 'Aquarius', symbol: '♒︎' },
  { name: 'Pisces', symbol: '♓︎' },
];

interface SpinningWheelProps {
  wheels: WheelLayer[];
  currentLayer: number;
  spinState: {
    isSpinning: boolean;
    finalAminoAcid: any;
    selectedCodon: string;
  };
  onCentralEyeClick: () => void;
}

const SpinningWheel: React.FC<SpinningWheelProps> = ({
  wheels,
  currentLayer,
  spinState,
  onCentralEyeClick,
}) => {
  const [isHovering, setIsHovering] = React.useState(false);
  
  // Central hub radius (w-34 = 136px, so radius = 68px)
  const centralHubRadius = 46;
  
  // Check if spin is complete
  const isSpinComplete = spinState.finalAminoAcid !== null || 
                        (spinState.selectedCodon !== '' && !spinState.isSpinning);
  
  // Eye is gold when: hovering (always), spinning, or spin complete but not hovering
  const isEyeGold = isHovering || spinState.isSpinning || (isSpinComplete && !isHovering);
  const areRunesWhite = spinState.isSpinning || spinState.finalAminoAcid || spinState.selectedCodon;

  const renderWheel = (wheel: WheelLayer, size: number, strokeWidth: number, zIndex: number) => {
    const radius = (size - strokeWidth) / 2;
    const centerX = size / 2;
    const centerY = size / 2;
    const isOuterWheel = size === 580; // Only outer wheel gets glow
    const isOuterWheel2 = size === 580; // Only outer wheel gets glow
    
    // Different text radius for each layer
    let textRadiusMultiplier = 0.85; // default
    if (size === 260) textRadiusMultiplier = 0.67;      // inner layer
    else if (size === 425) textRadiusMultiplier = 0.82; // middle layer
    else if (size === 580) textRadiusMultiplier = 0.89; // outer layer

    return (
      <div
        key={wheel.id}
        className={`absolute rounded-full transition-all duration-500 ${
          wheel.isSpinning 
            ? 'drop-shadow-2xl' 
            : 'drop-shadow-xl'
        }`}
        style={{
          width: size,
          height: size,
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) rotate(${wheel.rotation}deg)`,
          zIndex,
          transition: wheel.isSpinning 
            ? `transform ${
                size === 260 ? '4s' :     // Inner wheel: 4 seconds
                size === 425 ? '10s' :    // Middle wheel: 10 seconds  
                '16s'                     // Outer wheel: 16 seconds
              } cubic-bezier(0.05, 0.7, 0.1, 1)` 
            : 'transform 0.8s ease-out',
        }}
      >
        <div className="relative w-full h-full">
          {/* Main wheel container */}
          <div className="relative w-full h-full rounded-full overflow-hidden border border-white/20">
            {/* Holographic base */}
            <div 
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(from 0deg, 
                  rgba(244, 114, 182, 1), rgba(168, 85, 247, 1), rgba(139, 92, 246, 1), rgba(59, 130, 246, 1), 
                  rgba(6, 182, 212, 1), rgba(168, 85, 247, 1), rgba(139, 92, 246, 1), rgba(236, 72, 153, 1), rgba(244, 114, 182, 1))`,
                opacity: 1,
              }}
            />
            
            {/* Glass overlay effect */}
            
            {/* Sector divisions */}
            <svg width={size} height={size} className="absolute inset-0">
              {/* Nucleotide letters with magical glow */}
              {nucleotides.map((nucleotide, index) => {
                const angle = index * 90 + 45; // A=45°, U=135°, C=225°, G=315°
                const radian = (angle * Math.PI) / 180;
                const textRadius = radius * textRadiusMultiplier;
                const x = centerX + textRadius * Math.cos(radian);
                const y = centerY + textRadius * Math.sin(radian);
                
                // Calculate rotation to make text vertical to circumference and sync with wheel
                const textRotation = angle + 90;
               
               // Different font size for each layer
               let fontSizeMultiplier = 0.12; // default for outer layer
               if (size === 260) fontSizeMultiplier = 0.18;      // inner layer
               else if (size === 425) fontSizeMultiplier = 0.14; // middle layer

                return (
                  <g key={`text-${nucleotide.value}`}>
                    {/* Main text */}
                    <text
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="fill-white font-black pointer-events-none select-none"
                     fontSize={size * fontSizeMultiplier}
                      transform={`rotate(${textRotation} ${x} ${y})`}
                      style={{
                        fontWeight: '900',
                        fontFamily: 'Greek-Freak, fantasy, serif',
                        fontVariant: 'small-caps',
                      }}
                    >
                      {nucleotide.value}
                    </text>
                  </g>
                );
              })}
            </svg>
            
            {/* Inner highlight ring - only for non-outermost wheels */}
            <div 
              className="absolute rounded-full border-white"
              style={{
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderWidth: '4px',
              }}
            />
          </div>
          
          {/* Selection indicator */}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center p-4" style={{ transform: 'translateY(-150px)' }}>
      {/* Enhanced magical background aura */}
      <div 
        className="absolute inset-0 rounded-full opacity-40 animate-pulse"
        style={{
          background: `radial-gradient(circle, 
            rgba(168, 85, 247, 0.4) 0%, 
            rgba(244, 114, 182, 0.3) 25%, 
            rgba(6, 182, 212, 0.3) 50%, 
            rgba(34, 197, 94, 0.3) 75%, 
            transparent 100%)`,
          filter: 'blur(50px)',
        }}
      />
      
      {/* Additional mystical rings */}
      <div 
        className="absolute inset-12 rounded-full opacity-20 animate-spin"
        style={{
          background: `conic-gradient(from 0deg, 
            rgba(168, 85, 247, 0.3), 
            rgba(244, 114, 182, 0.3), 
            rgba(6, 182, 212, 0.3), 
            rgba(34, 197, 94, 0.3), 
            rgba(168, 85, 247, 0.3))`,
          filter: 'blur(25px)',
          animationDuration: '20s',
        }}
      />
      
      <div className="relative" style={{ width: '750px', height: '750px' }}>
        {/* Zodiac Ring */}
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-purple-500/30 shadow-2xl backdrop-blur-sm"
          style={{
            width: '650px',
            height: '650px',
            background: 'radial-gradient(circle, rgba(168,85,247,0.05) 0%, rgba(244,114,182,0.02) 50%, transparent 100%)',
            zIndex: 1,
          }}
        >
          <svg width="650" height="650" className="absolute inset-0">
            {/* Sector dividing lines */}
            {[...Array(12)].map((_, index) => {
              const angle = index * 30; // 30 degrees apart
              const radian = (angle * Math.PI) / 180;
              const innerRadius = 255; // Start from inner edge (290 * 650/720)
              const outerRadius = 323; // End at outer edge (355 * 650/720)
              const centerX = 321; // Center X (360 * 650/720)
              const centerY = 321; // Center Y (360 * 650/720)
              
              const x1 = centerX + innerRadius * Math.cos(radian);
              const y1 = centerY + innerRadius * Math.sin(radian);
              const x2 = centerX + outerRadius * Math.cos(radian);
              const y2 = centerY + outerRadius * Math.sin(radian);
              
              return (
                <line
                  key={`sector-line-${index}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="rgba(168,85,247,0.4)"
                  strokeWidth="2"
                />
              );
            })}
            
            {zodiacSymbols.map((zodiac, index) => {
              const angle = (index * 30) - 75; // 30 degrees apart, starting from top-right like in image
              const radian = (angle * Math.PI) / 180;
              const radius = 305; // Distance from center - positioned closer to outer border
              const centerX = 321; // Center X (360 * 650/720)
              const centerY = 321; // Center Y (360 * 650/720)
              const x = centerX + radius * Math.cos(radian);
              const y = centerY + radius * Math.sin(radian);
              
              return (
                <g key={zodiac.name}>
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-purple-200 pointer-events-none select-none"
                    fontSize="20"
                    style={{
                      fontFamily: 'Greek-Freak, fantasy, serif',
                    }}
                  >
                    {zodiac.symbol}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" style={{ width: '650px', height: '650px', zIndex: 100 }}>
        {/* Enhanced magical pointer */}
        <div className="absolute left-1/2 transform -translate-x-1/2" style={{ top: '0px', zIndex: 100 }}>
          {/* Diamond pointer container */}
          <div className="relative" style={{ left: '0px' }}>
            {/* Diamond pointer */}
            <div 
              className="relative shadow-2xl"
              style={{
                width: '32px',
                height: '78px',
                background: 'linear-gradient(135deg, rgba(255,215,0,1) 0%, rgba(255,193,7,1) 20%, rgba(255,235,59,1) 40%, rgba(255,215,0,1) 60%, rgba(218,165,32,1) 80%, rgba(255,215,0,1) 100%)',
                clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                filter: 'drop-shadow(0 8px 32px rgba(255,215,0,0.8)) drop-shadow(0 0 20px rgba(255,193,7,0.6))',
                border: '2px solid rgba(255,215,0,0.8)',
              }}
            >
              {/* Inner highlight */}
              <div 
                className="absolute inset-1 opacity-100"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,235,59,1) 0%, rgba(255,215,0,0.9) 30%, rgba(218,165,32,0.8) 60%, rgba(255,193,7,1) 100%)',
                  clipPath: 'polygon(50% 10%, 90% 50%, 50% 90%, 10% 50%)',
                }}
              />
              
              {/* Mysterious symbols */}
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Central mystical eye symbol */}
                <div 
                  className="absolute text-amber-900 font-bold pointer-events-none select-none"
                  style={{
                    fontSize: '12px',
                    textShadow: '0 0 8px rgba(255,215,0,0.8), 0 0 16px rgba(255,193,7,0.6)',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  ◉
                </div>
                
                {/* Ancient runes around the diamond */}
                <div 
                  className="absolute text-amber-800 font-bold pointer-events-none select-none opacity-80"
                  style={{
                    fontSize: '10px',
                    textShadow: '0 0 6px rgba(255,215,0,0.6)',
                    top: '20%',
                    left: '50%',
                    transform: 'translate(-50%, -50%) rotate(0deg)',
                  }}
                >
                  ᚱ
                </div>
                
                <div 
                  className="absolute text-amber-800 font-bold pointer-events-none select-none opacity-80"
                  style={{
                    fontSize: '10px',
                    textShadow: '0 0 6px rgba(255,215,0,0.6)',
                    top: '80%',
                    left: '50%',
                    transform: 'translate(-50%, -50%) rotate(180deg)',
                  }}
                >
                  ᛟ
                </div>
                
                <div 
                  className="absolute text-amber-800 font-bold pointer-events-none select-none opacity-80"
                  style={{
                    fontSize: '10px',
                    textShadow: '0 0 6px rgba(255,215,0,0.6)',
                    top: '50%',
                    left: '20%',
                    transform: 'translate(-50%, -50%) rotate(-90deg)',
                  }}
                >
                  ᚦ
                </div>
                
                <div 
                  className="absolute text-amber-800 font-bold pointer-events-none select-none opacity-80"
                  style={{
                    fontSize: '10px',
                    textShadow: '0 0 6px rgba(255,215,0,0.6)',
                    top: '50%',
                    left: '80%',
                    transform: 'translate(-50%, -50%) rotate(90deg)',
                  }}
                >
                  ᚨ
                </div>
              </div>
              
              {/* Additional gold elements */}
              <div 
                className="absolute top-1 left-1/2 transform -translate-x-1/2 opacity-100"
                style={{
                  width: '8px',
                  height: '8px',
                  background: 'radial-gradient(circle, rgba(255,235,59,1), rgba(255,215,0,0.8))',
                  borderRadius: '50%',
                  border: '1px solid rgba(255,215,0,1)',
                }}
              />
            </div>
            
            {/* Glow effect around diamond */}
            <div 
              className="absolute inset-0 opacity-100"
              style={{
                width: '32px',
                height: '78px',
                background: 'linear-gradient(135deg, rgba(255,215,0,0.4), rgba(255,193,7,0.4), rgba(255,235,59,0.4), rgba(218,165,32,0.4))',
                clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                filter: 'blur(8px)',
                transform: 'scale(1.2)',
                zIndex: -1,
              }}
            />
          </div>
        </div>

        {/* Render wheels from outermost to innermost */}
        {renderWheel(wheels[2], 580, 18, 20)}  {/* Outermost */}
        {renderWheel(wheels[1], 425, 14, 30)}  {/* Middle */}
        {renderWheel(wheels[0], 260, 10, 40)}   {/* Innermost */}

        {/* Sector lines rendered separately with proper z-index */}
        {wheels.map((wheel, wheelIndex) => {
          const size = wheelIndex === 0 ? 260 : wheelIndex === 1 ? 425 : 580;
          const strokeWidth = wheelIndex === 0 ? 10 : wheelIndex === 1 ? 14 : 18;
          const radius = (size - strokeWidth) / 2;
          const centerX = size / 2;
          const centerY = size / 2;
          
          // Define sector line starting radius for each wheel
          const sectorLineStartRadius = wheelIndex === 0 ? centralHubRadius : // innermost: 45px
                                       wheelIndex === 1 ? 127 :              // middle: 127px
                                       210;                                   // outer: 210px
          
          return (
            <div
              key={`sector-lines-${wheel.id}`}
              className="absolute"
              style={{
                width: size,
                height: size,
                top: '50%',
                left: '50%',
                transform: `translate(-50%, -50%) rotate(${wheel.rotation}deg)`,
                zIndex: 50,
                pointerEvents: 'none',
                transition: wheel.isSpinning 
                  ? `transform ${
                      size === 260 ? '4s' :     // Inner wheel: 4 seconds
                      size === 425 ? '10s' :    // Middle wheel: 10 seconds  
                      '16s'                     // Outer wheel: 16 seconds
                    } cubic-bezier(0.05, 0.7, 0.1, 1)` 
                  : 'transform 0.8s ease-out',
              }}
            >
              <svg width={size} height={size} className="absolute inset-0">
                {/* Sector lines */}
                {[0, 90, 180, 270].map((angle) => {
                  const radian = (angle * Math.PI) / 180;
                  const x1 = centerX + sectorLineStartRadius * Math.cos(radian);
                  const y1 = centerY + sectorLineStartRadius * Math.sin(radian);
                  const x2 = centerX + (radius + strokeWidth/2 - 3) * Math.cos(radian);
                  const y2 = centerY + (radius + strokeWidth/2 - 3) * Math.sin(radian);
                  
                  return (
                    <line
                      key={angle}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="rgb(255,255,255)"
                      strokeWidth={4}
                      strokeOpacity="1"
                    />
                  );
                })}
              </svg>
            </div>
          );
        })}

        {/* Enhanced magical center hub */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" style={{ zIndex: 60 }}>
          {/* Outer glow */}
          <div 
            className="absolute inset-0 w-34 h-34 rounded-full opacity-70 animate-pulse"
            style={{
              background: 'radial-gradient(circle, rgba(6,182,212,0.8), rgba(168,85,247,0.6), rgba(244,114,182,0.4), transparent)',
              filter: 'blur(20px)',
              transform: 'scale(1.5)',
            }}
          />
          
          {/* Main hub */}
          <div 
            className="relative w-34 h-34 rounded-full shadow-2xl flex items-center justify-center border-3 border-cyan-400/40 backdrop-blur-sm cursor-pointer transition-all duration-300"
            onClick={onCentralEyeClick}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            style={{
              background: `radial-gradient(circle at 30% 30%, 
                rgba(255,255,255,0.95) 0%, 
                rgba(6,182,212,0.8) 30%, 
                rgba(168,85,247,0.9) 60%, 
                rgba(244,114,182,0.8) 100%)`,
              boxShadow: '0 0 50px rgba(6,182,212,0.6), inset 0 0 25px rgba(255,255,255,0.3)',
            }}
          >
            {/* Inner highlight border - no glow effects */}
            <div 
              className="absolute inset-0 rounded-full border-white"
              style={{
                borderWidth: '4px',
              }}
            />
            
            <div 
              className="w-24 h-24 rounded-full flex items-center justify-center shadow-inner border border-cyan-300/30"
              style={{
                background: `radial-gradient(circle at 40% 40%, 
                  rgba(255,255,255,0.9) 0%, 
                  rgba(6,182,212,0.7) 50%, 
                  rgba(168,85,247,0.8) 100%)`,
              }}
            >
              {/* Mysterious symbols overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Central mystical eye symbol */}
                <div 
                  className={`absolute font-bold pointer-events-none select-none transition-all duration-300 ${
                    isEyeGold ? 'text-yellow-600' : 'text-cyan-800'
                  }`}
                  style={{
                    fontSize: '30px',
                    textShadow: isEyeGold 
                      ? '0 0 8px rgba(255,215,0,0.8), 0 0 16px rgba(255,193,7,0.6)'
                      : '0 0 8px rgba(6,182,212,0.8), 0 0 16px rgba(168,85,247,0.6)',
                    top: 'calc(50% - 1px)',
                    left: 'calc(50%)',
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  ◉
                </div>
                
                {/* Ancient runes around the circle */}
                <div 
                  className={`absolute font-bold pointer-events-none select-none transition-all duration-300 ${
                    areRunesWhite ? 'text-white' : 'text-cyan-700 opacity-80'
                  }`}
                  style={{
                    fontSize: '20px',
                    textShadow: areRunesWhite 
                      ? '0 0 6px rgba(255,255,255,0.8), 0 0 12px rgba(255,255,255,0.4)'
                      : '0 0 6px rgba(6,182,212,0.6)',
                    top: '15%',
                    left: '50%',
                    transform: 'translate(-50%, -50%) rotate(0deg)',
                    animation: areRunesWhite ? 'pulse 2s ease-in-out infinite' : 'none',
                  }}
                >
                  ᚱ
                </div>
                
                <div 
                  className={`absolute font-bold pointer-events-none select-none transition-all duration-300 ${
                    areRunesWhite ? 'text-white' : 'text-cyan-700 opacity-80'
                  }`}
                  style={{
                    fontSize: '20px',
                    textShadow: areRunesWhite 
                      ? '0 0 6px rgba(255,255,255,0.8), 0 0 12px rgba(255,255,255,0.4)'
                      : '0 0 6px rgba(6,182,212,0.6)',
                    top: '85%',
                    left: '50%',
                    transform: 'translate(-50%, -50%) rotate(180deg)',
                    animation: areRunesWhite ? 'pulse 2s ease-in-out infinite' : 'none',
                  }}
                >
                  ᛟ
                </div>
                
                <div 
                  className={`absolute font-bold pointer-events-none select-none transition-all duration-300 ${
                    areRunesWhite ? 'text-white' : 'text-cyan-700 opacity-80'
                  }`}
                  style={{
                    fontSize: '20px',
                    textShadow: areRunesWhite 
                      ? '0 0 6px rgba(255,255,255,0.8), 0 0 12px rgba(255,255,255,0.4)'
                      : '0 0 6px rgba(6,182,212,0.6)',
                    top: '50%',
                    left: '15%',
                    transform: 'translate(-50%, -50%) rotate(-90deg)',
                    animation: areRunesWhite ? 'pulse 2s ease-in-out infinite' : 'none',
                  }}
                >
                  ᚦ
                </div>
                
                <div 
                  className={`absolute font-bold pointer-events-none select-none transition-all duration-300 ${
                    areRunesWhite ? 'text-white' : 'text-cyan-700 opacity-80'
                  }`}
                  style={{
                    fontSize: '20px',
                    textShadow: areRunesWhite 
                      ? '0 0 6px rgba(255,255,255,0.8), 0 0 12px rgba(255,255,255,0.4)'
                      : '0 0 6px rgba(6,182,212,0.6)',
                    top: '50%',
                    left: '85%',
                    transform: 'translate(-50%, -50%) rotate(90deg)',
                    animation: areRunesWhite ? 'pulse 2s ease-in-out infinite' : 'none',
                  }}
                >
                  ᚨ
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
      </div>
    </div>
  );
};

export default SpinningWheel;