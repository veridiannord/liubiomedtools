import React from 'react';
import { Dna, Moon, Stars } from 'lucide-react';

interface ControlPanelProps {
  selectedCodon: string;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ selectedCodon }) => {
  return (
    <div className="relative p-8">
      {/* Floating moon phase indicator */}
      <div className="absolute top-4 right-4 flex items-center space-x-2 text-purple-300/80">
        <Moon className="w-5 h-5" />
        <span className="text-sm font-medium">Mystical Phase</span>
      </div>
      
      <div className="relative z-10">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">
            <div className="relative">
              <Dna className="w-10 h-10 text-cyan-400 mr-3 animate-pulse" />
              <Stars className="w-4 h-4 text-yellow-400 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Mystical Amino Oracle
            </h1>
          </div>
          <div className="mt-4 italic text-cyan-300/70 text-sm">
            "The building blocks of life whisper secrets to those who listen..."
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;