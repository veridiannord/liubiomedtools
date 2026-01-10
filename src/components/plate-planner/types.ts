export interface CompoundInput {
  id: string;
  name: string;
  concentration: string;
  concentrationUnit: string;
}

export interface CellLineInput {
  id: string;
  name: string;
  density: number;
  densityCoefficient: number;
  densityUnit: string;
}

export interface WellData {
  compounds: Array<{
    name: string;
    concentration: string;
    concentrationUnit: string;
    color: string;
  }>;
  cellLines: Array<{
    name: string;
    density: number;
    densityCoefficient: number;
    densityUnit: string;
    shape: string;
  }>;
}

export interface PlateData {
  [wellId: string]: WellData;
}

export type ViewMode = 'main' | 'compound' | 'cellLine';
export type PlateType = '24 Well' | '96 Well' | '384 Well';