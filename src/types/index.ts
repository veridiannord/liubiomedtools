export type Nucleotide = 'A' | 'U' | 'C' | 'G';

export interface AminoAcid {
  name: string;
  abbreviation: string;
  codons: string[];
}

export interface WheelLayer {
  id: number;
  isSpinning: boolean;
  selectedValue: Nucleotide | null;
  rotation: number;
}

export interface SpinState {
  isSpinning: boolean;
  currentLayer: number;
  selectedCodon: string;
  finalAminoAcid: AminoAcid | null;
}