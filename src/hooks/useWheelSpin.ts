import { useState, useCallback } from 'react';
import { Nucleotide, WheelLayer, SpinState, AminoAcid } from '../types';
import { aminoAcids, nucleotides } from '../data/codonData';

export const useWheelSpin = () => {
  const [wheels, setWheels] = useState<WheelLayer[]>([
    { id: 1, isSpinning: false, selectedValue: null, rotation: 0 },
    { id: 2, isSpinning: false, selectedValue: null, rotation: 0 },
    { id: 3, isSpinning: false, selectedValue: null, rotation: 0 },
  ]);

  const [spinState, setSpinState] = useState<SpinState>({
    isSpinning: false,
    currentLayer: 0,
    selectedCodon: '',
    finalAminoAcid: null,
  });

  const [filteredAminoAcids, setFilteredAminoAcids] = useState<AminoAcid[]>(aminoAcids);
  const [isSpinSettled, setIsSpinSettled] = useState<boolean>(false);

  const getRandomNucleotide = (): Nucleotide => {
    const randomIndex = Math.floor(Math.random() * 4);
    return nucleotides[randomIndex].value;
  };

  const filterAminoAcids = useCallback((codonPrefix: string) => {
    return aminoAcids.filter(acid => 
      acid.codons.some(codon => codon.startsWith(codonPrefix))
    );
  }, []);

  const spinWheel = useCallback(async (layerIndex: number): Promise<Nucleotide> => {
    return new Promise((resolve) => {
      let spinDuration = 4000; // Base duration for inner layer
      if (layerIndex === 1) {
        spinDuration = 10000; // Middle layer (10 seconds)
      } else if (layerIndex === 2) {
        spinDuration = 16000; // Outer layer (16 seconds)
      }
      
      // Step 1: Randomly select a nucleotide first
      const selectedNucleotide = getRandomNucleotide();
      
      // Step 2: Define the rotation ranges for each nucleotide selection
      // A should be between 181 to 269 degree clockwise rotation
      // G should be 271 to 359 degree
      // C is 1 to 90 degree
      // U is 91 to 179 degree
      const nucleotideRanges = {
        A: { min: 181, max: 269 },
        G: { min: 271, max: 359 },
        C: { min: 1, max: 90 },
        U: { min: 91, max: 179 }
      };
      
      // Step 3: Randomly choose a rotation within the selected nucleotide's range
      const range = nucleotideRanges[selectedNucleotide];
      const extraDegree = Math.random() * (range.max - range.min) + range.min;
      
      // Step 4: Add multiple full rotations (n*360) for visual effect
      let baseRotations = 4 + Math.floor(Math.random() * 4); // 4-7 base rotations
      
      // Add extra rotations based on layer
      if (layerIndex === 1) { // Middle wheel
        baseRotations += 10;
      } else if (layerIndex === 2) { // Outer wheel
        baseRotations += 20;
      }
      
      const fullRotations = baseRotations * 360;
      const finalRotation = fullRotations + extraDegree;

      // Start spinning immediately
      setWheels(prev => prev.map((wheel, index) => 
        index === layerIndex 
          ? { ...wheel, isSpinning: true, rotation: finalRotation }
          : wheel
      ));

      setTimeout(() => {
        setWheels(prev => prev.map((wheel, index) => 
          index === layerIndex 
            ? { ...wheel, isSpinning: false, selectedValue: selectedNucleotide }
            : wheel
        ));

        resolve(selectedNucleotide);
      }, spinDuration);
    });
  }, []);

  const startSpin = useCallback(async () => {
    if (spinState.isSpinning) return;

    // Reset state
    setSpinState({
      isSpinning: true,
      currentLayer: 0,
      selectedCodon: '',
      finalAminoAcid: null,
    });
    
    setWheels(wheels.map(wheel => ({ ...wheel, selectedValue: null, rotation: 0 })));
    setFilteredAminoAcids(aminoAcids);

    let currentCodon = '';

    // Start all wheels spinning simultaneously
    const wheelPromises = [0, 1, 2].map(i => spinWheel(i));
    
    // Wait for each wheel to complete and update codon progressively
    for (let i = 0; i < 3; i++) {
      setSpinState(prev => ({ ...prev, currentLayer: i }));
      
      const selectedNucleotide = await wheelPromises[i];
      currentCodon += selectedNucleotide;
      
      // Filter amino acids based on current codon prefix
      const filtered = filterAminoAcids(currentCodon);
      setFilteredAminoAcids(filtered);
    }

    // Find the final amino acid
    const finalAmino = aminoAcids.find(acid => 
      acid.codons.includes(currentCodon)
    );

    setSpinState({
      isSpinning: false,
      currentLayer: -1,
      selectedCodon: currentCodon,
      finalAminoAcid: finalAmino || null,
    });

    // Add a small delay to ensure state has fully settled
    setTimeout(() => {
      setIsSpinSettled(true);
    }, 100);
  }, [spinState.isSpinning, filterAminoAcids, spinWheel]);

  const reset = useCallback(() => {
    setIsSpinSettled(false);
    setWheels(wheels.map(wheel => ({ 
      ...wheel, 
      selectedValue: null, 
      rotation: 0, 
      isSpinning: false 
    })));
    setSpinState({
      isSpinning: false,
      currentLayer: 0,
      selectedCodon: '',
      finalAminoAcid: null,
    });
    setFilteredAminoAcids(aminoAcids);
  }, []);

  const handleCentralEyeClick = useCallback(() => {
    // Check if spin is complete - use currentLayer -1 as definitive indicator
    const isSpinComplete = !spinState.isSpinning && spinState.currentLayer === -1;
    if (isSpinComplete) {
      reset();
    } else if (!spinState.isSpinning) {
      // If not spinning and no result, start spin
      startSpin();
    }
  }, [spinState.isSpinning, spinState.currentLayer, reset, startSpin]);

  return {
    wheels,
    spinState,
    filteredAminoAcids,
    startSpin,
    reset,
    handleCentralEyeClick,
  };
};