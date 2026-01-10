import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, TestTube, Beaker, ClipboardCopy, Printer, Trash2 } from 'lucide-react';
import { Link } from "react-router-dom";

interface DilutionFormData {
  initialConcentration: number;
  concentrationUnit: string;
  desiredVolume: number;
  volumeUnit: string;
  dilutionFactor: number;
  dilutionSteps: number;
}

interface DilutionStep {
  stepNumber: number;
  concentration: number;
  concentrationUnit: string;
  transferVolume: number;
  diluentVolume: number;
  totalVolume: number;
  volumeUnit: string;
}

interface CustomParameter {
  concentration: number | null;
  concentrationUnit: string;
  volume: number | null;
  volumeUnit: string;
}

type CalculationMode = 'input' | 'custom';

const concentrationFactors: Record<string, number> = {
  'mg/mL': 1,
  'μg/mL': 0.001,
  'ng/mL': 0.000001,
  'pg/mL': 0.000000001,
  'mol/L': 1000,
  'mmol/L': 1,
  'μmol/L': 0.001,
  'nmol/L': 0.000001,
  '%': 10,
  'X': 1
};

const unitProgression: Record<string, string[]> = {
  'mg/mL': ['mg/mL', 'μg/mL', 'ng/mL', 'pg/mL'],
  'μg/mL': ['μg/mL', 'ng/mL', 'pg/mL'],
  'ng/mL': ['ng/mL', 'pg/mL'],
  'pg/mL': ['pg/mL'],
  'mol/L': ['mol/L', 'mmol/L', 'μmol/L', 'nmol/L'],
  'mmol/L': ['mmol/L', 'μmol/L', 'nmol/L'],
  'μmol/L': ['μmol/L', 'nmol/L'],
  'nmol/L': ['nmol/L'],
  '%': ['%'],
  'X': ['X']
};

const getBestUnit = (concentration: number, currentUnit: string): { value: number, unit: string } => {
  const progression = unitProgression[currentUnit] || [currentUnit];

  for (const unit of progression) {
    const convertedValue = normalizeConcentration(concentration, currentUnit, unit);
    if (convertedValue >= 1) {
      return { value: convertedValue, unit };
    }
  }

  const smallestUnit = progression[progression.length - 1];
  return {
    value: normalizeConcentration(concentration, currentUnit, smallestUnit),
    unit: smallestUnit
  };
};

const normalizeConcentration = (value: number, fromUnit: string, toUnit: string): number => {
  const fromFactor = concentrationFactors[fromUnit] || 1;
  const toFactor = concentrationFactors[toUnit] || 1;
  return (value * fromFactor) / toFactor;
};

const areUnitsCompatible = (unit1: string, unit2: string): boolean => {
  const unitFamilies = [
    ['mg/mL', 'μg/mL', 'ng/mL', 'pg/mL'],
    ['mol/L', 'mmol/L', 'μmol/L', 'nmol/L'],
    ['%'],
    ['X']
  ];

  const family1 = unitFamilies.find(family => family.includes(unit1));
  const family2 = unitFamilies.find(family => family.includes(unit2));

  return family1 === family2 && family1 !== undefined;
};

const calculateDilutionSteps = (data: DilutionFormData): DilutionStep[] => {
  const {
    initialConcentration,
    desiredVolume,
    dilutionFactor,
    dilutionSteps
  } = data;

  const steps: DilutionStep[] = [];

  const firstTransferVolume = desiredVolume / (dilutionFactor - 1);

  let currentConcentration = initialConcentration;

  const { value: initialConcValue, unit: initialConcUnit } = getBestUnit(currentConcentration, data.concentrationUnit);

  steps.push({
    stepNumber: 0,
    concentration: initialConcValue,
    concentrationUnit: initialConcUnit,
    transferVolume: 0,
    diluentVolume: 0,
    totalVolume: firstTransferVolume + desiredVolume,
    volumeUnit: data.volumeUnit
  });

  for (let i = 1; i <= dilutionSteps; i++) {
    const newConcentration = currentConcentration / dilutionFactor;
    const { value: stepConcValue, unit: stepConcUnit } = getBestUnit(newConcentration, data.concentrationUnit);

    const transferVolume = desiredVolume / (dilutionFactor - 1);
    const diluentVolume = desiredVolume;
    const totalVolume = transferVolume + diluentVolume;

    steps.push({
      stepNumber: i,
      concentration: stepConcValue,
      concentrationUnit: stepConcUnit,
      transferVolume,
      diluentVolume,
      totalVolume,
      volumeUnit: data.volumeUnit
    });

    currentConcentration = newConcentration;
  }

  return steps;
};

const calculateNormalModeDilutionSteps = (data: DilutionFormData): DilutionStep[] => {
  const {
    initialConcentration,
    desiredVolume,
    dilutionFactor,
    dilutionSteps
  } = data;

  const steps: DilutionStep[] = [];

  let currentConcentration = initialConcentration;

  const { value: initialConcValue, unit: initialConcUnit } = getBestUnit(currentConcentration, data.concentrationUnit);

  steps.push({
    stepNumber: 0,
    concentration: initialConcValue,
    concentrationUnit: initialConcUnit,
    transferVolume: 0,
    diluentVolume: 0,
    totalVolume: desiredVolume,
    volumeUnit: data.volumeUnit
  });

  for (let i = 1; i <= dilutionSteps; i++) {
    const newConcentration = currentConcentration / dilutionFactor;
    const { value: stepConcValue, unit: stepConcUnit } = getBestUnit(newConcentration, data.concentrationUnit);

    const totalVolume = desiredVolume;
    const transferVolume = totalVolume / dilutionFactor;
    const diluentVolume = totalVolume - transferVolume;

    steps.push({
      stepNumber: i,
      concentration: stepConcValue,
      concentrationUnit: stepConcUnit,
      transferVolume,
      diluentVolume,
      totalVolume,
      volumeUnit: data.volumeUnit
    });

    currentConcentration = newConcentration;
  }

  return steps;
};

const calculateCustomDilutions = (parameters: CustomParameter[]): DilutionStep[] => {
  const validParams = parameters.filter(p => p.concentration !== null && p.volume !== null);

  if (validParams.length < 2) {
    throw new Error('At least two valid concentrations are required');
  }

  const sortedParams = [...parameters]
    .filter(p => p.concentration !== null && p.volume !== null)
    .sort((a, b) => {
      const concA = normalizeConcentration(a.concentration!, a.concentrationUnit, 'mg/mL');
      const concB = normalizeConcentration(b.concentration!, b.concentrationUnit, 'mg/mL');
      return concA - concB;
    });

  const steps: DilutionStep[] = [];
  let previousTransferVolume = 0;

  for (let i = 0; i < sortedParams.length; i++) {
    const currentParam = sortedParams[i];
    const currentConc = currentParam.concentration!;
    const desiredVolume = currentParam.volume!;

    let transferVolume = 0;
    let totalVolume = desiredVolume + previousTransferVolume;

    if (i < sortedParams.length - 1) {
      const nextParam = sortedParams[i + 1];
      const nextConc = nextParam.concentration!;

      const currentConcNormalized = currentConc;
      const nextConcNormalized = normalizeConcentration(
        nextConc,
        nextParam.concentrationUnit,
        currentParam.concentrationUnit
      );

      if (i === 0) {
        transferVolume = (desiredVolume * currentConcNormalized) / nextConcNormalized;
      } else {
        transferVolume = (totalVolume * currentConcNormalized) / nextConcNormalized;
      }
    }

    const diluentVolume = totalVolume - transferVolume;

    steps.push({
      stepNumber: sortedParams.length - 1 - i,
      concentration: currentConc,
      concentrationUnit: currentParam.concentrationUnit,
      transferVolume,
      diluentVolume,
      totalVolume,
      volumeUnit: currentParam.volumeUnit
    });

    previousTransferVolume = transferVolume;
  }

  return steps.reverse();
};

const calculateAlternativeCustomDilutions = (parameters: CustomParameter[]): DilutionStep[] => {
  const validParams = parameters.filter(p => p.concentration !== null && p.volume !== null);

  if (validParams.length < 2) {
    throw new Error('At least two valid concentrations are required');
  }

  const sortedParams = [...parameters]
    .filter(p => p.concentration !== null && p.volume !== null)
    .sort((a, b) => {
      const concA = normalizeConcentration(a.concentration!, a.concentrationUnit, 'mg/mL');
      const concB = normalizeConcentration(b.concentration!, b.concentrationUnit, 'mg/mL');
      return concA - concB;
    });

  const steps: DilutionStep[] = [];
  let previousTransferVolume = 0;


  for (let i = 0; i < sortedParams.length; i++) {
    const currentParam = sortedParams[i];
    const currentConc = currentParam.concentration!;
    const desiredVolume = currentParam.volume!;

    let totalVolume = desiredVolume + previousTransferVolume;
    let transferVolume = 0;

    if (i < sortedParams.length - 1) {
      const nextParam = sortedParams[i + 1];

      const currentConcNormalized = currentConc;
      const nextConcNormalized = normalizeConcentration(
        nextParam.concentration!,
        nextParam.concentrationUnit,
        currentParam.concentrationUnit
      );

      let candidateTotalVolume = Math.ceil(desiredVolume + previousTransferVolume);
      let foundValidVolume = false;
      let attempts = 0;

      while (!foundValidVolume) {
        attempts++;

        if (attempts > 1000000) {
          break;
        }

        const calculatedTransferVolume = (currentConcNormalized * candidateTotalVolume) / nextConcNormalized;

        if (Math.abs(calculatedTransferVolume - Math.round(calculatedTransferVolume)) < 0.001) {
          totalVolume = candidateTotalVolume;
          transferVolume = Math.round(calculatedTransferVolume);
          foundValidVolume = true;
        }

        if (!foundValidVolume) {
          candidateTotalVolume++;
        }
      }

      if (!foundValidVolume) {
        totalVolume = Math.ceil(desiredVolume + previousTransferVolume);
        const calculatedTransferVolume = (currentConcNormalized * totalVolume) / nextConcNormalized;
        transferVolume = Math.round(calculatedTransferVolume);
      }
    }

    const diluentVolume = totalVolume - transferVolume;

    steps.push({
      stepNumber: sortedParams.length - 1 - i,
      concentration: currentConc,
      concentrationUnit: currentParam.concentrationUnit,
      transferVolume,
      diluentVolume,
      totalVolume,
      volumeUnit: currentParam.volumeUnit
    });

    previousTransferVolume = transferVolume;
  }

  return steps.reverse();
};

const calculateFlexibleCustomDilutions = (parameters: CustomParameter[]): DilutionStep[] => {
  const validParams = parameters.filter(p => p.concentration !== null && p.volume !== null);

  if (validParams.length < 2) {
    throw new Error('At least two valid concentrations are required');
  }

  const sortedParams = [...parameters]
    .filter(p => p.concentration !== null && p.volume !== null)
    .sort((a, b) => {
      const concA = normalizeConcentration(a.concentration!, a.concentrationUnit, 'mg/mL');
      const concB = normalizeConcentration(b.concentration!, b.concentrationUnit, 'mg/mL');
      return concA - concB;
    });

  const steps: DilutionStep[] = [];
  let previousTransferVolume = 0;

  for (let i = 0; i < sortedParams.length; i++) {
    const currentParam = sortedParams[i];
    const currentConc = currentParam.concentration!;
    const desiredVolume = currentParam.volume!;

    let totalVolume = desiredVolume + previousTransferVolume;
    let transferVolume = 0;

    if (i < sortedParams.length - 1) {
      const nextParam = sortedParams[i + 1];

      const currentConcNormalized = currentConc;
      const nextConcNormalized = normalizeConcentration(
        nextParam.concentration!,
        nextParam.concentrationUnit,
        currentParam.concentrationUnit
      );

      let candidateTotalVolume = desiredVolume + previousTransferVolume;

      const minTransferVolume = (currentConcNormalized * candidateTotalVolume) / nextConcNormalized;

      const targetTransferVolume = Math.ceil(minTransferVolume);

      totalVolume = (targetTransferVolume * nextConcNormalized) / currentConcNormalized;
      transferVolume = targetTransferVolume;
    }

    const diluentVolume = totalVolume - transferVolume;

    steps.push({
      stepNumber: sortedParams.length - 1 - i,
      concentration: currentConc,
      concentrationUnit: currentParam.concentrationUnit,
      transferVolume,
      diluentVolume,
      totalVolume,
      volumeUnit: currentParam.volumeUnit
    });

    previousTransferVolume = transferVolume;
  }

  return steps.reverse();
};

const volumeUnitProgression: Record<string, string> = {
  'L': 'mL',
  'mL': 'μL',
  'μL': 'nL',
  'nL': 'nL'
};

const volumeConversionFactor: Record<string, number> = {
  'L': 1000,
  'mL': 1000,
  'μL': 1000,
  'nL': 1
};

const concentrationUnits = [
  'mg/mL', 'μg/mL', 'ng/mL', 'pg/mL',
  'mol/L', 'mmol/L', 'μmol/L', 'nmol/L',
  '%', 'X'
];

const volumeUnits = ['mL', 'μL', 'L', 'nL'];

interface DilutionFormProps {
  onCalculate: (data: DilutionFormData | CustomParameter[]) => void;
  isCalculated: boolean;
}

const DilutionForm: React.FC<DilutionFormProps> = ({ onCalculate, isCalculated }) => {
  const [mode, setMode] = useState<CalculationMode>('input');
  const [numConcentrations, setNumConcentrations] = useState<number | null>(2);
  const [numConcentrationsError, setNumConcentrationsError] = useState<string | null>(null);
  const [customUnitCompatibilityError, setCustomUnitCompatibilityError] = useState<string | null>(null);
  const [customVolumeUnit, setCustomVolumeUnit] = useState<string>('mL');
  const [customParameters, setCustomParameters] = useState<CustomParameter[]>([
    { concentration: null, concentrationUnit: 'mg/mL', volume: null, volumeUnit: 'mL' },
    { concentration: null, concentrationUnit: 'mg/mL', volume: null, volumeUnit: 'mL' }
  ]);
  const [showApplyButton, setShowApplyButton] = useState(false);
  const [buttonClicked, setButtonClicked] = useState(false);
  const [buttonPosition, setButtonPosition] = useState({ top: 0, left: 0 });
  const firstVolumeInputRef = useRef<HTMLInputElement>(null);

  const [initialConcentration, setInitialConcentration] = useState<number | null>(null);
  const [concentrationUnit, setConcentrationUnit] = useState<string>('mg/mL');
  const [desiredVolume, setDesiredVolume] = useState<number | null>(null);
  const [volumeUnit, setVolumeUnit] = useState<string>('mL');
  const [dilutionFactor, setDilutionFactor] = useState<number | null>(null);
  const [dilutionSteps, setDilutionSteps] = useState<number | null>(null);
  const [finalConcentration, setFinalConcentration] = useState<number | null>(null);
  const [finalConcentrationUnit, setFinalConcentrationUnit] = useState<string>('mg/mL');
  const [unitCompatibilityError, setUnitCompatibilityError] = useState<string | null>(null);

  const updateDilutionFactor = (
    initial: number | null,
    initialUnit: string,
    final: number | null,
    finalUnit: string,
    steps: number | null
  ) => {
    if (initial && final && steps && initial > 0 && final > 0 && steps > 0) {
      if (!areUnitsCompatible(initialUnit, finalUnit)) {
        setUnitCompatibilityError('Initial and final concentration units are not compatible');
        setDilutionFactor(null);
        return;
      }

      setUnitCompatibilityError(null);

      const normalizedInitial = normalizeConcentration(initial, initialUnit, 'mg/mL');
      const normalizedFinal = normalizeConcentration(final, finalUnit, 'mg/mL');

      if (normalizedFinal >= normalizedInitial) {
        return;
      }

      const totalDilutionFactor = normalizedInitial / normalizedFinal;
      const perStepDilutionFactor = Math.pow(totalDilutionFactor, 1 / steps);

      setDilutionFactor(perStepDilutionFactor);
    }
  };

  const handleInitialConcentrationChange = (value: number | null) => {
    setInitialConcentration(value);
    updateDilutionFactor(value, concentrationUnit, finalConcentration, finalConcentrationUnit, dilutionSteps);
  };

  const handleConcentrationUnitChange = (unit: string) => {
    setConcentrationUnit(unit);
    updateDilutionFactor(initialConcentration, unit, finalConcentration, finalConcentrationUnit, dilutionSteps);
  };

  const handleFinalConcentrationChange = (value: number | null) => {
    setFinalConcentration(value);
    updateDilutionFactor(initialConcentration, concentrationUnit, value, finalConcentrationUnit, dilutionSteps);
  };

  const handleFinalConcentrationUnitChange = (unit: string) => {
    setFinalConcentrationUnit(unit);
    updateDilutionFactor(initialConcentration, concentrationUnit, finalConcentration, unit, dilutionSteps);
  };

  const handleDilutionStepsChange = (value: number | null) => {
    setDilutionSteps(value);
    updateDilutionFactor(initialConcentration, concentrationUnit, finalConcentration, finalConcentrationUnit, value);
  };

  const handleModeChange = (newMode: CalculationMode) => {
    setMode(newMode);
    setShowApplyButton(false);
    setButtonClicked(false);
  };

  const handleNumConcentrationsChange = (value: number) => {
    setNumConcentrations(value);

    if (!Number.isInteger(value) || value < 2) {
      setNumConcentrationsError('Number of concentrations must be an integer ≥ 2');
      return;
    }

    setNumConcentrationsError(null);
    setShowApplyButton(false);
    setButtonClicked(false);

    if (value > customParameters.length) {
      const newParams = [...customParameters];
      for (let i = customParameters.length; i < value; i++) {
        newParams.push({
          concentration: null,
          concentrationUnit: 'mg/mL',
          volume: null,
          volumeUnit: customVolumeUnit
        });
      }
      setCustomParameters(newParams);
    } else {
      setCustomParameters(customParameters.slice(0, value));
    }
  };

  const handleNumConcentrationsInputChange = (inputValue: string) => {
    if (inputValue === '') {
      setNumConcentrations(null);
      setNumConcentrationsError(null);
      return;
    }

    const value = Number(inputValue);
    if (isNaN(value)) {
      setNumConcentrations(null);
      setNumConcentrationsError('Please enter a valid number');
      return;
    }

    handleNumConcentrationsChange(value);
  };

  const handleCustomVolumeUnitChange = (unit: string) => {
    setCustomVolumeUnit(unit);
    const updatedParams = customParameters.map(param => ({
      ...param,
      volumeUnit: unit
    }));
    setCustomParameters(updatedParams);
  };

  const updateCustomParameter = (index: number, field: keyof CustomParameter, value: string | number | null) => {
    const newParams = [...customParameters];

    newParams[index] = { ...newParams[index], [field]: value };
    setCustomParameters(newParams);

    if (field === 'concentrationUnit') {
      validateCustomUnitCompatibility(newParams);
    }

    if (index === 0 && field === 'volume') {
      setButtonClicked(false);
      setShowApplyButton(value !== null && value !== '');
    }
  };

  const validateCustomUnitCompatibility = (params: CustomParameter[]) => {
    const paramsWithConcentration = params.filter(p => p.concentration !== null);

    if (paramsWithConcentration.length < 2) {
      setCustomUnitCompatibilityError(null);
      return;
    }

    const firstUnit = paramsWithConcentration[0].concentrationUnit;
    const incompatibleFound = paramsWithConcentration.some(param =>
      !areUnitsCompatible(firstUnit, param.concentrationUnit)
    );

    if (incompatibleFound) {
      setCustomUnitCompatibilityError('Concentration units are not compatible');
    } else {
      setCustomUnitCompatibilityError(null);
    }
  };

  const handleApplyToAll = () => {
    const firstVolume = customParameters[0].volume;
    if (firstVolume !== null && firstVolume !== '') {
      const updatedParams = customParameters.map((param, index) => {
        if (index === 0) return param;
        return { ...param, volume: firstVolume };
      });
      setCustomParameters(updatedParams);
      setButtonClicked(true);
      setShowApplyButton(false);
    }
  };

  const calculateButtonPosition = () => {
    if (firstVolumeInputRef.current) {
      const rect = firstVolumeInputRef.current.getBoundingClientRect();
      setButtonPosition({
        top: rect.top + window.scrollY,
        left: rect.right + window.scrollX + 8
      });
    }
  };

  useEffect(() => {
    if (showApplyButton && !buttonClicked) {
      calculateButtonPosition();

      const handleResize = () => calculateButtonPosition();
      const handleScroll = () => calculateButtonPosition();

      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll, true);

      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleScroll, true);
      };
    }
  }, [showApplyButton, buttonClicked]);

  useEffect(() => {
    const firstVolume = customParameters[0]?.volume;
    setShowApplyButton(firstVolume !== null && firstVolume !== '' && !buttonClicked);
  }, [customParameters, buttonClicked]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (unitCompatibilityError || customUnitCompatibilityError) {
      return;
    }

    if (mode === 'input' && initialConcentration && desiredVolume && dilutionFactor && dilutionSteps) {
      onCalculate({
        initialConcentration,
        concentrationUnit,
        desiredVolume,
        volumeUnit,
        dilutionFactor,
        dilutionSteps
      });
    } else if (mode === 'custom') {
      setShowApplyButton(false);
      setButtonClicked(false);
      onCalculate(customParameters);
    }
  };

  const handleClear = () => {
    if (mode === 'input') {
      setInitialConcentration(null);
      setDesiredVolume(null);
      setDilutionFactor(null);
      setDilutionSteps(null);
      setFinalConcentration(null);
      setUnitCompatibilityError(null);
    } else {
      const clearedParams = customParameters.map(param => ({
        ...param,
        concentration: null,
        volume: null
      }));
      setCustomParameters(clearedParams);
      setCustomUnitCompatibilityError(null);
      setShowApplyButton(false);
      setButtonClicked(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-6">
        <div className="flex justify-center items-center">
          <div className="inline-flex rounded-md shadow-sm">
            <div className="relative inline-flex items-center bg-gray-200 rounded-md p-1 gap-1">
              <div
                className={`absolute top-1 bottom-1 bg-white rounded transition-all duration-300 ease-in-out z-0 ${
                  mode === 'input'
                    ? 'left-1 w-[160px]'
                    : 'left-[165px] w-[180px]'
                }`}
              />
              <button
                type="button"
                onClick={() => handleModeChange('input')}
                className={`relative z-10 px-4 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[160px] text-center ${
                  mode === 'input'
                    ? 'text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Input Parameters
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('custom')}
                className={`relative z-10 px-4 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[180px] text-center ${
                  mode === 'custom'
                    ? 'text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Custom Parameters
              </button>
            </div>
          </div>
        </div>
      </div>

      {mode === 'custom' ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Number of Concentrations
            </label>
            <input
              type="text"
              value={numConcentrations ?? ''}
              onChange={(e) => handleNumConcentrationsInputChange(e.target.value)}
              min="2"
              className={`w-full rounded-md border py-1.5 px-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-transparent ${
                numConcentrationsError
                  ? 'border-red-300 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="Enter number of concentrations (≥ 2)"
            />
            {numConcentrationsError && (
              <p className="mt-1 text-sm text-red-600">{numConcentrationsError}</p>
            )}
          </div>

          {numConcentrations && numConcentrations >= 2 && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Volume Unit (for all volumes)
                </label>
                <select
                  value={customVolumeUnit}
                  onChange={(e) => handleCustomVolumeUnitChange(e.target.value)}
                  className="w-full rounded-md border border-gray-300 py-2 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                >
                  <option value="mL">mL</option>
                  <option value="μL">μL</option>
                  <option value="L">L</option>
                  <option value="nL">nL</option>
                </select>
              </div>

            <div className="max-h-[calc(100vh-400px)] overflow-y-auto rounded-md border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-2 py-1.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">#</th>
                  <th className="px-2 py-1.5 text-left text-sm font-medium text-gray-500 tracking-wider">Concentration</th>
                  <th className="px-2 py-1.5 text-left text-sm font-medium text-gray-500 tracking-wider">Volume ({customVolumeUnit})</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {customParameters.map((param, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-2 py-1.5 text-xs text-gray-500 whitespace-nowrap">{index + 1}</td>
                    <td className="px-2 py-1">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={param.concentration ?? ''}
                          onChange={(e) => {
                            const value = e.target.value === '' ? null : Number(e.target.value);
                            updateCustomParameter(index, 'concentration', value);
                            if (value !== null) {
                              validateCustomUnitCompatibility(customParameters.map((p, i) =>
                                i === index ? { ...p, concentration: value } : p
                              ));
                            }
                          }}
                          className="w-20 flex-none rounded border border-gray-300 py-1 px-1.5 text-sm"
                        />
                        <select
                          value={param.concentrationUnit}
                          onChange={(e) => updateCustomParameter(index, 'concentrationUnit', e.target.value)}
                          className="w-20 flex-none rounded border border-gray-300 py-1 px-1 text-sm bg-gray-50"
                        >
                          {concentrationUnits.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-2 py-1">
                        <input
                          ref={index === 0 ? firstVolumeInputRef : null}
                          type="number"
                          value={param.volume ?? ''}
                          onChange={(e) => {
                            const value = e.target.value === '' ? null : Number(e.target.value);
                            updateCustomParameter(index, 'volume', value);
                          }}
                          className="w-20 flex-none rounded border border-gray-300 py-1 px-1.5 text-sm"
                        />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            {customUnitCompatibilityError && (
              <p className="text-sm text-red-600 mt-2">{customUnitCompatibilityError}</p>
            )}
            </>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Initial Concentration
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={initialConcentration ?? ''}
                onChange={(e) => handleInitialConcentrationChange(e.target.value === '' ? null : Number(e.target.value))}
                required
                min="0.0001"
                step="any"
                className="flex-1 rounded border border-gray-300 py-2 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={concentrationUnit}
                onChange={(e) => handleConcentrationUnitChange(e.target.value)}
                className="w-20 flex-none rounded border border-gray-300 py-2 px-3 text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-[42px]"
              >
                {concentrationUnits.map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Desired Volume
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={desiredVolume ?? ''}
                onChange={(e) => setDesiredVolume(e.target.value === '' ? null : Number(e.target.value))}
                required
                min="0.0001"
                step="any"
                className="flex-1 rounded border border-gray-300 py-2 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={volumeUnit}
                onChange={(e) => setVolumeUnit(e.target.value)}
                className="w-20 flex-none rounded border border-gray-300 py-2 px-3 text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-[42px]"
              >
                {volumeUnits.map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Dilution Factor (1:{dilutionFactor ? dilutionFactor.toFixed(2) : ''})
            </label>
            <input
              type="number"
              value={dilutionFactor ?? ''}
              onChange={(e) => {
                if (!finalConcentration) {
                  setDilutionFactor(e.target.value === '' ? null : Number(e.target.value));
                }
              }}
              disabled={finalConcentration !== null}
              required
              min="1.0001"
              step="any"
              className={`w-full rounded-md border border-gray-300 py-2 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                finalConcentration !== null ? 'bg-gray-100 cursor-not-allowed' : ''
              }`}
              title={finalConcentration !== null ? 'Dilution factor is automatically calculated from final concentration' : ''}
            />
            {finalConcentration !== null && (
              <p className="text-xs text-gray-500">
                Automatically calculated from final concentration
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Number of Dilution Steps
            </label>
            <input
              type="number"
              value={dilutionSteps ?? ''}
              onChange={(e) => handleDilutionStepsChange(e.target.value === '' ? null : Number(e.target.value))}
              required
              min="1"
              max="20"
              className="w-full rounded-md border border-gray-300 py-2 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Final Concentration (Optional)
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={finalConcentration ?? ''}
                onChange={(e) => handleFinalConcentrationChange(e.target.value === '' ? null : Number(e.target.value))}
                min="0.0001"
                step="any"
                className="flex-1 rounded border border-gray-300 py-2 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={finalConcentrationUnit}
                onChange={(e) => handleFinalConcentrationUnitChange(e.target.value)}
                className="w-20 flex-none rounded border border-gray-300 py-2 px-3 text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-[42px]"
              >
                {concentrationUnits.map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>
            <p className="text-xs text-gray-500">
              Dilution factor will be automatically calculated
            </p>
            {unitCompatibilityError && (
              <p className="text-sm text-red-600 mt-1">{unitCompatibilityError}</p>
            )}
          </div>
        </>
      )}

      <div className="pt-2 flex gap-2">
        <button
          type="submit"
          disabled={!!unitCompatibilityError || !!customUnitCompatibilityError}
          className={`flex-1 py-2 px-4 transition ease-in duration-200 text-center text-base font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 rounded-md ${
            unitCompatibilityError || customUnitCompatibilityError
              ? 'bg-gray-400 cursor-not-allowed text-white'
              : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 focus:ring-offset-blue-200 text-white'
          }`}
        >
          {isCalculated ? 'Recalculate' : 'Calculate Dilution Plan'}
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors rounded-md border border-blue-200"
        >
          Clear
        </button>
      </div>

      {showApplyButton && !buttonClicked && mode === 'custom' && createPortal(
        <button
          type="button"
          onClick={handleApplyToAll}
          className="fixed z-[9999] px-3 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-md shadow-lg transition-[background-color,transform,box-shadow] duration-200 ease-in-out hover:shadow-xl whitespace-nowrap"
          style={{
            top: `${buttonPosition.top}px`,
            left: `${buttonPosition.left}px`,
          }}
        >
          Apply to All
        </button>,
        document.body
      )}
    </form>
  );
};

interface DilutionTableProps {
  steps: DilutionStep[];
  formData?: DilutionFormData;
  isCustomMode?: boolean;
}

const DilutionTable: React.FC<DilutionTableProps> = ({ steps, formData, isCustomMode = false }) => {
  const formatNumber = (num: number) => {
    const str = num.toFixed(3);
    return str.replace(/\.?0+$/, '');
  };

  const hasZeroTransferVolumes = isCustomMode && steps.some((step, index) =>
    index !== 0 && step.transferVolume === 0
  );

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Step
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Concentration
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Transfer Volume
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Diluent Volume
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Volume
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {steps.map((step, index) => (
              <tr key={step.stepNumber} className={step.stepNumber % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {step.stepNumber}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {formatNumber(step.concentration)} {step.concentrationUnit}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                  isCustomMode && index !== 0 && step.transferVolume === 0
                    ? 'text-red-600 font-medium'
                    : 'text-gray-700'
                }`}>
                  {formatNumber(step.transferVolume)} {step.volumeUnit}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {formatNumber(step.diluentVolume)} {step.volumeUnit}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {formatNumber(step.totalVolume)} {step.volumeUnit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasZeroTransferVolumes && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
          <p>Dilution factor too high for current volume unit. Please switch plan or use smaller unit for volume.</p>
        </div>
      )}
    </div>
  );
};

interface DilutionVisualProps {
  steps: DilutionStep[];
  formData?: DilutionFormData;
}

const DilutionVisual: React.FC<DilutionVisualProps> = ({ steps, formData }) => {
  const getColor = (index: number, total: number) => {
    const startColor = [59, 130, 246];
    const endColor = [139, 92, 246];

    const factor = index / (total - 1);

    const r = Math.round(startColor[0] + factor * (endColor[0] - startColor[0]));
    const g = Math.round(startColor[1] + factor * (endColor[1] - startColor[1]));
    const b = Math.round(startColor[2] + factor * (endColor[2] - startColor[2]));

    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <div className="py-4">
      <div className="flex flex-col md:flex-row md:flex-wrap justify-center md:justify-start gap-6">
        {steps.map((step, index) => (
          <div key={step.stepNumber} className="flex items-center">
            <div
              className="flex flex-col items-center transition-all duration-300 ease-in-out transform hover:-translate-y-1"
              style={{
                animationDelay: `${index * 0.1}s`
              }}
            >
              <div className="w-24 text-center mb-0.5">
                <p className="text-sm font-semibold text-gray-700 overflow-hidden text-ellipsis" title={`${step.concentration.toFixed(2)} ${step.concentrationUnit}`}>
                  {step.concentration.toFixed(2)} {step.concentrationUnit}
                </p>
              </div>

              <div className="relative w-16 h-44 mb-2">
                <div className="absolute bottom-0 left-0 right-0 w-16 h-40 bg-white border-2 border-gray-300 rounded-b-2xl overflow-hidden">
                  <div
                    className="absolute bottom-0 left-0 right-0 transition-all duration-500 ease-out"
                    style={{
                      height: '75%',
                      backgroundColor: getColor(index, steps.length),
                      opacity: 0.8
                    }}
                  />
                </div>

                <div className="absolute bottom-2 left-0 w-3 h-36 flex flex-col justify-between items-end">
                  {[0, 1, 2, 3].map(mark => (
                    <div key={mark} className="w-2 h-px bg-gray-400" />
                  ))}
                </div>
              </div>

              <div className="w-24 text-center">
                <p className="font-medium text-sm">Step {step.stepNumber}</p>
                <p className="text-xs text-gray-700 font-medium mt-1" title={`${step.diluentVolume.toFixed(4)} ${step.volumeUnit}`}>
                  {step.diluentVolume.toFixed(2)} {step.volumeUnit}
                </p>
                <p className={`text-xs text-gray-700 font-medium mt-1 flex items-center justify-center gap-1 ${index === 0 ? 'invisible' : ''}`} title={index > 0 ? `${step.transferVolume.toFixed(4)} ${step.volumeUnit}` : ''}>
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                  {index > 0 ? `${step.transferVolume.toFixed(2)} ${step.volumeUnit}` : '\u00A0'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center text-sm text-gray-500">
        <p>Transfer the indicated volume from the previous tube into each tube, then add diluent to reach the final volume.</p>
      </div>
    </div>
  );
};

interface DilutionResultsProps {
  steps: DilutionStep[];
  alternativeSteps?: DilutionStep[];
  flexibleSteps?: DilutionStep[];
  normalModeSteps?: DilutionStep[];
  formData: DilutionFormData;
  onVolumeUnitToggle: () => void;
  initialDisplayVolumeUnit: string | null;
  smallerDisplayVolumeUnit: string | null;
  isVolumeUnitToggled: boolean;
  isInputMode: boolean;
  manualOverrideDisabled: boolean;
  originalFormData: DilutionFormData | CustomParameter[] | null;
}

const DilutionResults: React.FC<DilutionResultsProps> = ({
  steps,
  alternativeSteps,
  flexibleSteps,
  normalModeSteps,
  formData,
  onVolumeUnitToggle,
  initialDisplayVolumeUnit,
  smallerDisplayVolumeUnit,
  isVolumeUnitToggled,
  isInputMode,
  manualOverrideDisabled,
  originalFormData
}) => {
  const [view, setView] = useState<'table' | 'visual'>('table');
  const [selectedPlan, setSelectedPlan] = useState<'standard' | 'alternative' | 'flexible'>('standard');
  const [inputModePlan, setInputModePlan] = useState<'plan1' | 'plan2'>('plan1');
  const [copySuccess, setCopySuccess] = useState(false);
  const [previousPlan, setPreviousPlan] = useState<'standard' | 'alternative' | 'flexible'>('standard');

  const formatNumber = (num: number) => {
    return num.toFixed(3);
  };

  const isCustomMode = formData.dilutionFactor === 0 && (alternativeSteps || flexibleSteps);

  useEffect(() => {
    if (!isCustomMode || manualOverrideDisabled || isVolumeUnitToggled) return;
    if (previousPlan === selectedPlan) return;

    if (previousPlan === 'standard' && (selectedPlan === 'alternative' || selectedPlan === 'flexible')) {
      const standardVolume = steps[0]?.totalVolume || 0;

      let selectedPlanVolume = 0;
      if (selectedPlan === 'alternative' && alternativeSteps) {
        selectedPlanVolume = alternativeSteps[0]?.totalVolume || 0;
      } else if (selectedPlan === 'flexible' && flexibleSteps) {
        selectedPlanVolume = flexibleSteps[0]?.totalVolume || 0;
      }

      if (selectedPlanVolume > standardVolume * 1.5) {
        onVolumeUnitToggle();
      }
    }

    setPreviousPlan(selectedPlan);
  }, [selectedPlan, previousPlan, isCustomMode, manualOverrideDisabled, isVolumeUnitToggled, steps, alternativeSteps, flexibleSteps, onVolumeUnitToggle]);

  const getCurrentSteps = () => {
    if (isInputMode) {
      return inputModePlan === 'plan2' && normalModeSteps ? normalModeSteps : steps;
    }

    if (!isCustomMode) return steps;

    switch (selectedPlan) {
      case 'alternative':
        return alternativeSteps || steps;
      case 'flexible':
        return flexibleSteps || steps;
      default:
        return steps;
    }
  };

  const currentSteps = getCurrentSteps();

  const getHighestConcentration = (planSteps: DilutionStep[]) => {
    return planSteps[0].concentration;
  };

  const getHighestConcentrationUnit = (planSteps: DilutionStep[]) => {
    return planSteps[0].concentrationUnit;
  };

  const getHighestConcentrationVolume = (planSteps: DilutionStep[]) => {
    return planSteps[0].totalVolume;
  };

  const getHighestConcentrationVolumeUnit = (planSteps: DilutionStep[]) => {
    return planSteps[0].volumeUnit;
  };

  const generatePlanText = (planSteps: DilutionStep[], isAlternative: boolean = false) => {
    const header = `${isAlternative ? 'Alternative ' : ''}Serial Dilution Plan\n\n`;
    const highestConc = getHighestConcentration(planSteps);

    const highestStep = planSteps[0];

    const params = `Highest concentration: ${formatNumber(highestConc)} ${highestStep.concentrationUnit}\n` +
      `Volume needed: ${formatNumber(getHighestConcentrationVolume(planSteps))} ${getHighestConcentrationVolumeUnit(planSteps)}\n` +
      `Dilution factor: ${formData.dilutionFactor ? `1:${formData.dilutionFactor}` : 'Custom'}\n` +
      `Number of steps: ${formData.dilutionSteps}\n\n`;

    const tableHeader = `Step\tConcentration\tTransfer Volume\tDiluent Volume\tTotal Volume\n`;

    const tableRows = planSteps.map(step => {
      return `${step.stepNumber}\t${formatNumber(step.concentration)} ${step.concentrationUnit}\t` +
        `${formatNumber(step.transferVolume)} ${step.volumeUnit}\t` +
        `${formatNumber(step.diluentVolume)} ${step.volumeUnit}\t` +
        `${formatNumber(step.totalVolume)} ${step.volumeUnit}`;
    }).join('\n');

    return header + params + tableHeader + tableRows;
  };

  const copyToClipboard = () => {
    const planSteps = currentSteps;
    const textToCopy = generatePlanText(planSteps, isCustomMode && selectedPlan !== 'standard');

    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4 print:m-0 print:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 print:hidden">
        <div className="mb-2 md:mb-0">
          <div className="inline-flex rounded-md shadow-sm gap-2">
            {isInputMode && normalModeSteps && (
              <div className="relative inline-flex items-center bg-gray-200 rounded-md p-1 gap-1 mr-4">
                <div
                  className={`absolute top-1 bottom-1 bg-white rounded transition-all duration-300 ease-in-out z-0 ${
                    inputModePlan === 'plan1'
                      ? 'left-1 w-[70px]'
                      : 'left-[75px] w-[70px]'
                  }`}
                />
                <button
                  onClick={() => setInputModePlan('plan1')}
                  className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[70px] text-center ${
                    inputModePlan === 'plan1'
                      ? 'text-blue-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  Plan 1
                </button>
                <button
                  onClick={() => setInputModePlan('plan2')}
                  className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[70px] text-center ${
                    inputModePlan === 'plan2'
                      ? 'text-blue-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  Plan 2
                </button>
              </div>
            )}

            {isCustomMode && (
              <div className="relative inline-flex items-center bg-gray-200 rounded-md p-1 gap-1 mr-4">
                <div
                  className={`absolute top-1 bottom-1 bg-white rounded transition-all duration-300 ease-in-out z-0 ${
                    selectedPlan === 'standard'
                     ? 'left-1 w-[120px]'
                      : selectedPlan === 'alternative'
                     ? 'left-[125px] w-[150px]'
                     : 'left-[280px] w-[160px]'
                  }`}
                />
                <button
                  onClick={() => setSelectedPlan('standard')}
                 className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[120px] text-center ${
                    selectedPlan === 'standard'
                      ? 'text-blue-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  Standard Plan
                </button>
                <button
                  onClick={() => setSelectedPlan('alternative')}
                 className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[150px] text-center ${
                    selectedPlan === 'alternative'
                      ? 'text-blue-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  Integer Optimized
                </button>
                {flexibleSteps && (
                  <button
                    onClick={() => setSelectedPlan('flexible')}
                   className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[160px] text-center ${
                      selectedPlan === 'flexible'
                        ? 'text-blue-600'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    Transfer Optimized
                  </button>
                )}
              </div>
            )}

            <div className="relative inline-flex items-center bg-gray-200 rounded-md p-1 gap-1">
              <div
                className={`absolute top-1 bottom-1 bg-white rounded transition-all duration-300 ease-in-out z-0 ${
                  view === 'table'
                    ? 'left-1 w-[100px]'
                    : 'left-[105px] w-[70px]'
                }`}
              />
              <button
                onClick={() => setView('table')}
                className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[100px] text-center ${
                  view === 'table'
                    ? 'text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Table View
              </button>
              <button
                onClick={() => setView('visual')}
                className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[70px] text-center ${
                  view === 'visual'
                    ? 'text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Visual
              </button>
            </div>

            {isCustomMode && initialDisplayVolumeUnit && smallerDisplayVolumeUnit && initialDisplayVolumeUnit !== smallerDisplayVolumeUnit && (
              <div className="relative inline-flex items-center bg-gray-200 rounded-md p-1 gap-1">
                <div
                  className={`absolute top-1 bottom-1 bg-white rounded transition-all duration-300 ease-in-out z-0 ${
                    isVolumeUnitToggled
                      ? 'right-1 w-[60px]'
                      : 'left-1 w-[60px]'
                  }`}
                />
                <button
                  onClick={onVolumeUnitToggle}
                  className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[60px] text-center ${
                    !isVolumeUnitToggled
                      ? 'text-blue-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  {initialDisplayVolumeUnit}
                </button>
                <button
                  onClick={onVolumeUnitToggle}
                  className={`relative z-10 px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus:outline-none w-[60px] text-center ${
                    isVolumeUnitToggled
                      ? 'text-blue-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  {smallerDisplayVolumeUnit}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="print:mt-0">
        <div className="bg-gray-50 p-4 rounded-md mb-4 print:bg-white print:p-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-gray-500">Highest Concentration</p>
              <p className="font-medium">{formatNumber(getHighestConcentration(currentSteps))} {getHighestConcentrationUnit(currentSteps)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Volume Needed</p>
              <p className="font-medium">{formatNumber(getHighestConcentrationVolume(currentSteps))} {getHighestConcentrationVolumeUnit(currentSteps)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Dilution Factor</p>
              <p className="font-medium">{formData.dilutionFactor ? `1:${formData.dilutionFactor}` : 'Custom'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Number of Steps</p>
              <p className="font-medium">{formData.dilutionSteps}</p>
            </div>
          </div>
        </div>

        <div>
          {view === 'table' ? (
            <DilutionTable steps={currentSteps} formData={formData} isCustomMode={isCustomMode} />
          ) : (
            <DilutionVisual steps={currentSteps} formData={formData} />
          )}
        </div>
      </div>
    </div>
  );
};

const DilutionCalculator: React.FC = () => {
  const [dilutionSteps, setDilutionSteps] = useState<DilutionStep[]>([]);
  const [alternativeSteps, setAlternativeSteps] = useState<DilutionStep[] | undefined>();
  const [flexibleSteps, setFlexibleSteps] = useState<DilutionStep[] | undefined>();
  const [normalModeSteps, setNormalModeSteps] = useState<DilutionStep[] | undefined>();
  const [formData, setFormData] = useState<DilutionFormData | null>(null);
  const [isCalculated, setIsCalculated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [originalFormData, setOriginalFormData] = useState<DilutionFormData | CustomParameter[] | null>(null);
  const [isVolumeUnitToggled, setIsVolumeUnitToggled] = useState(false);
  const [initialDisplayVolumeUnit, setInitialDisplayVolumeUnit] = useState<string | null>(null);
  const [smallerDisplayVolumeUnit, setSmallerDisplayVolumeUnit] = useState<string | null>(null);
  const [isInputMode, setIsInputMode] = useState(false);
  const [manualOverrideDisabled, setManualOverrideDisabled] = useState(false);

  const formatNumber = (num: number) => {
    return num.toFixed(3);
  };

  const getNextSmallerUnit = (currentUnit: string): string => {
    return volumeUnitProgression[currentUnit] || currentUnit;
  };

  const handleVolumeUnitToggle = () => {
    if (!formData || !originalFormData || !initialDisplayVolumeUnit || !smallerDisplayVolumeUnit) return;

    if (!isVolumeUnitToggled) {
      const conversionFactor = volumeConversionFactor[initialDisplayVolumeUnit] || 1;

      if (Array.isArray(originalFormData)) {
        const convertedParams = originalFormData.map(param => ({
          ...param,
          volume: param.volume ? param.volume * conversionFactor : param.volume,
          volumeUnit: smallerDisplayVolumeUnit
        }));
        handleCalculate(convertedParams, true);
      } else {
        const convertedData = {
          ...originalFormData,
          desiredVolume: originalFormData.desiredVolume * conversionFactor,
          volumeUnit: smallerDisplayVolumeUnit
        };
        handleCalculate(convertedData, true);
      }
      setIsVolumeUnitToggled(true);
    } else {
      setManualOverrideDisabled(true);
      handleCalculate(originalFormData, true);
      setIsVolumeUnitToggled(false);
    }
  };

  const generatePlanText = (steps: DilutionStep[]) => {
    const header = `Serial Dilution Plan\n\n`;
    const params = `Initial concentration: ${formData?.initialConcentration} ${formData?.concentrationUnit}\n` +
      `Volume needed: ${steps[steps.length - 1]?.totalVolume} ${steps[steps.length - 1]?.volumeUnit}\n` +
      `Dilution factor: ${formData?.dilutionFactor ? `1:${formData.dilutionFactor}` : 'Custom'}\n` +
      `Number of steps: ${formData?.dilutionSteps}\n\n`;

    const tableHeader = `Step\tConcentration\tTransfer Volume\tDiluent Volume\tTotal Volume\n`;

    const tableRows = steps.map(step => {
      return `${step.stepNumber}\t${formatNumber(step.concentration)} ${step.concentrationUnit}\t` +
        `${formatNumber(step.transferVolume)} ${step.volumeUnit}\t` +
        `${formatNumber(step.diluentVolume)} ${step.volumeUnit}\t` +
        `${formatNumber(step.totalVolume)} ${step.volumeUnit}`;
    }).join('\n');

    return header + params + tableHeader + tableRows;
  };

  const copyToClipboard = () => {
    const textToCopy = generatePlanText(dilutionSteps);

    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCalculate = (data: DilutionFormData | CustomParameter[], isFromToggle: boolean = false) => {
    try {
      setError(null);

      if (!isFromToggle) {
        setIsVolumeUnitToggled(false);
        setManualOverrideDisabled(false);
        if (Array.isArray(data)) {
          setOriginalFormData(data.map(param => ({ ...param })));
        } else {
          setOriginalFormData({ ...data });
        }

        const currentVolumeUnit = Array.isArray(data)
          ? data[0]?.volumeUnit || 'mL'
          : data.volumeUnit;
        const nextSmallerUnit = getNextSmallerUnit(currentVolumeUnit);

        setInitialDisplayVolumeUnit(currentVolumeUnit);
        setSmallerDisplayVolumeUnit(nextSmallerUnit);
      }

      if (Array.isArray(data)) {
        const validParams = data.filter(p => p.concentration !== null && p.volume !== null);
        if (validParams.length < 2) {
          throw new Error('At least two complete concentration/volume pairs are required');
        }

        const normalizedConcentrations = validParams.map(param =>
          normalizeConcentration(param.concentration!, param.concentrationUnit, 'mg/mL')
        );

        const duplicates = normalizedConcentrations.filter((conc, index) =>
          normalizedConcentrations.indexOf(conc) !== index
        );

        if (duplicates.length > 0) {
          throw new Error('Duplicate concentrations detected. Please ensure all concentrations are different.');
        }

        const steps = calculateCustomDilutions(data);
        const altSteps = calculateAlternativeCustomDilutions(data);
        const flexSteps = calculateFlexibleCustomDilutions(data);

        const highestConcParam = validParams.reduce((highest, current) => {
          const currentNormalized = normalizeConcentration(current.concentration!, current.concentrationUnit, 'mg/mL');
          const highestNormalized = normalizeConcentration(highest.concentration!, highest.concentrationUnit, 'mg/mL');
          return currentNormalized > highestNormalized ? current : highest;
        });

        setDilutionSteps(steps);
        setAlternativeSteps(altSteps);
        setFlexibleSteps(flexSteps);
        setNormalModeSteps(undefined);
        setFormData({
          initialConcentration: steps[0].concentration,
          concentrationUnit: highestConcParam.concentrationUnit,
          desiredVolume: steps[0].totalVolume,
          volumeUnit: highestConcParam.volumeUnit,
          dilutionFactor: 0,
          dilutionSteps: steps.length - 1
        });
        setIsInputMode(false);
        setIsCalculated(true);
      } else {
        if (data.initialConcentration <= 0) {
          throw new Error('Initial concentration must be greater than zero');
        }

        if (data.desiredVolume <= 0) {
          throw new Error('Desired volume must be greater than zero');
        }

        if (data.dilutionFactor <= 1) {
          throw new Error('Dilution factor must be greater than one');
        }

        if (data.dilutionSteps <= 0 || data.dilutionSteps > 20) {
          throw new Error('Number of dilution steps must be between 1 and 20');
        }

        const steps = calculateDilutionSteps(data);
        const normalSteps = calculateNormalModeDilutionSteps(data);
        setDilutionSteps(steps);
        setNormalModeSteps(normalSteps);
        setAlternativeSteps(undefined);
        setFlexibleSteps(undefined);
        setFormData(data);
        setIsInputMode(true);
        setIsCalculated(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsCalculated(false);
    }
  };

  const handleReset = () => {
    setDilutionSteps([]);
    setAlternativeSteps(undefined);
    setFlexibleSteps(undefined);
    setNormalModeSteps(undefined);
    setIsCalculated(false);
    setOriginalFormData(null);
    setIsVolumeUnitToggled(false);
    setInitialDisplayVolumeUnit(null);
    setSmallerDisplayVolumeUnit(null);
    setIsInputMode(false);
    setManualOverrideDisabled(false);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="lg:flex">
          <div className="lg:w-1/3 bg-gradient-to-b from-blue-50 to-indigo-50 p-4 lg:p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Input Parameters</h2>
            <DilutionForm onCalculate={handleCalculate} isCalculated={isCalculated} />

            {error && (
              <div className="mt-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700">
                <p>{error}</p>
              </div>
            )}
          </div>

          <div className="lg:w-2/3 p-4 lg:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                {isCalculated ? 'Dilution Plan' : 'Enter parameters to calculate'}
              </h2>

              {isCalculated && (
                <div className="flex space-x-2">
                  <button
                    onClick={copyToClipboard}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200"
                  >
                    <ClipboardCopy className="h-4 w-4 mr-1" />
                    {copySuccess ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={handlePrint}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200"
                  >
                    <Printer className="h-4 w-4 mr-1" />
                    Print
                  </button>
                  <button
                    onClick={handleReset}
                    className="text-sm px-3 py-1 text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>

            {isCalculated && formData && (
              <DilutionResults
                steps={dilutionSteps}
                alternativeSteps={alternativeSteps}
                flexibleSteps={flexibleSteps}
                normalModeSteps={normalModeSteps}
                formData={formData}
                onVolumeUnitToggle={handleVolumeUnitToggle}
                initialDisplayVolumeUnit={initialDisplayVolumeUnit}
                smallerDisplayVolumeUnit={smallerDisplayVolumeUnit}
                isVolumeUnitToggled={isVolumeUnitToggled}
                isInputMode={isInputMode}
                manualOverrideDisabled={manualOverrideDisabled}
                originalFormData={originalFormData}
              />
            )}

            {!isCalculated && (
              <div className="flex items-center justify-center h-48 text-gray-400">
                <p className="text-center">
                  Fill in the form to generate your serial dilution plan
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SerialDilutionCalculatorPage = () => {
  return (
    <div className="min-h-screen bg-background font-generic-sans">
      <header className="border-b bg-white/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/tools" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Tools
              </Link>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white">
                  <TestTube className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">Serial Dilution Calculator</h1>
                  <p className="text-sm text-muted-foreground">Generate serial dilution series</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <main className="flex-1 container mx-auto px-4 py-6 max-w-8xl">
            <DilutionCalculator />
          </main>
        </div>
      </main>
    </div>
  );
};

export default SerialDilutionCalculatorPage;
