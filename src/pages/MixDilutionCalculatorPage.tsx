import React, { useState, useCallback } from 'react';
import { Plus, Trash2, Calculator, Beaker, Volume2, ArrowLeft } from 'lucide-react';
import { Link } from "react-router-dom";

interface Solution {
  id: string;
  concentration: string;
  stockConcentration?: string;
  stockUnit?: ConcentrationUnit;
  finalConcentration?: string;
  finalUnit?: ConcentrationUnit;
}

interface VolumeUnit {
  symbol: string;
  name: string;
  toML: number;
}

interface ConcentrationUnit {
  symbol: string;
  name: string;
  type: 'molar' | 'mass';
  toBase: number;
}

type ConcentrationMode = 'fold' | 'percentage' | 'concentration';
type VolumeMode = 'total' | 'basal';

const volumeUnits: VolumeUnit[] = [
  { symbol: 'μL', name: 'Microliters', toML: 0.001 },
  { symbol: 'mL', name: 'Milliliters', toML: 1 },
  { symbol: 'L', name: 'Liters', toML: 1000 },
  { symbol: 'nL', name: 'Nanoliters', toML: 0.000001 },
  { symbol: 'pL', name: 'Picoliters', toML: 0.000000001 },
];

const molarUnits: ConcentrationUnit[] = [
  { symbol: 'M', name: 'Molar', type: 'molar', toBase: 1 },
  { symbol: 'mM', name: 'Millimolar', type: 'molar', toBase: 0.001 },
  { symbol: 'μM', name: 'Micromolar', type: 'molar', toBase: 0.000001 },
  { symbol: 'nM', name: 'Nanomolar', type: 'molar', toBase: 0.000000001 },
  { symbol: 'pM', name: 'Picomolar', type: 'molar', toBase: 0.000000000001 },
];

const massUnits: ConcentrationUnit[] = [
  { symbol: 'mg/mL', name: 'Milligrams per milliliter', type: 'mass', toBase: 1 },
  { symbol: 'μg/mL', name: 'Micrograms per milliliter', type: 'mass', toBase: 0.001 },
  { symbol: 'ng/mL', name: 'Nanograms per milliliter', type: 'mass', toBase: 0.000001 },
  { symbol: 'pg/mL', name: 'Picograms per milliliter', type: 'mass', toBase: 0.000000001 },
];

const allConcentrationUnits = [...molarUnits, ...massUnits];

const MixDilutionCalculatorPage = () => {
  const [solutions, setSolutions] = useState<Solution[]>([
    {
      id: '1',
      concentration: '',
      stockConcentration: '',
      stockUnit: molarUnits[0],
      finalConcentration: '',
      finalUnit: molarUnits[0]
    }
  ]);
  const [totalVolume, setTotalVolume] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<VolumeUnit>(volumeUnits[1]);
  const [concentrationMode, setConcentrationMode] = useState<ConcentrationMode>('fold');
  const [concentrationErrors, setConcentrationErrors] = useState<Record<string, string>>({});
  const [volumeMode, setVolumeMode] = useState<VolumeMode>('total');
  const [results, setResults] = useState<{
    transferVolumes: Array<{ solution: Solution; volume: number }>;
    diluentVolume: number;
    totalVolumeML: number;
  } | null>(null);

  const addSolution = useCallback(() => {
    const newId = (Math.max(...solutions.map(s => parseInt(s.id))) + 1).toString();
    setSolutions(prev => [...prev, {
      id: newId,
      concentration: '',
      stockConcentration: '',
      stockUnit: molarUnits[0],
      finalConcentration: '',
      finalUnit: molarUnits[0]
    }]);
  }, [solutions]);

  const deleteSolution = useCallback((id: string) => {
    if (solutions.length > 1) {
      setSolutions(prev => prev.filter(s => s.id !== id));
    }
  }, [solutions.length]);

  const updateConcentration = useCallback((id: string, concentration: string) => {
    setSolutions(prev => prev.map(s =>
      s.id === id ? { ...s, concentration } : s
    ));
  }, []);

  const updateStockConcentration = useCallback((id: string, stockConcentration: string) => {
    setSolutions(prev => prev.map(s =>
      s.id === id ? { ...s, stockConcentration } : s
    ));
    setConcentrationErrors(prev => ({ ...prev, [id]: '' }));
  }, []);

  const updateStockUnit = useCallback((id: string, stockUnit: ConcentrationUnit) => {
    setSolutions(prev => prev.map(s =>
      s.id === id ? { ...s, stockUnit } : s
    ));
    setConcentrationErrors(prev => ({ ...prev, [id]: '' }));
  }, []);

  const updateFinalConcentration = useCallback((id: string, finalConcentration: string) => {
    setSolutions(prev => prev.map(s =>
      s.id === id ? { ...s, finalConcentration } : s
    ));
    setConcentrationErrors(prev => ({ ...prev, [id]: '' }));
  }, []);

  const updateFinalUnit = useCallback((id: string, finalUnit: ConcentrationUnit) => {
    setSolutions(prev => prev.map(s =>
      s.id === id ? { ...s, finalUnit } : s
    ));
    setConcentrationErrors(prev => ({ ...prev, [id]: '' }));
  }, []);

  const calculate = useCallback(() => {
    const inputVolumeML = parseFloat(totalVolume) * selectedUnit.toML;
    if (!inputVolumeML || inputVolumeML <= 0) return;

    setConcentrationErrors({});

    let validSolutions;
    let foldValues: number[] = [];

    if (concentrationMode === 'concentration') {
      validSolutions = solutions.filter(s =>
        s.stockConcentration && parseFloat(s.stockConcentration) > 0 &&
        s.finalConcentration && parseFloat(s.finalConcentration) > 0 &&
        s.stockUnit && s.finalUnit
      );

      if (validSolutions.length === 0) return;

      const errors: Record<string, string> = {};

      validSolutions.forEach(solution => {
        if (solution.stockUnit!.type !== solution.finalUnit!.type) {
          errors[solution.id] = 'Stock and final must have same concentration type (molar or mass)';
        } else {
          const stockInBase = parseFloat(solution.stockConcentration!) * solution.stockUnit!.toBase;
          const finalInBase = parseFloat(solution.finalConcentration!) * solution.finalUnit!.toBase;

          if (finalInBase > stockInBase) {
            errors[solution.id] = 'Final concentration cannot be higher than stock concentration';
          } else {
            const fold = stockInBase / finalInBase;
            foldValues.push(fold);
          }
        }
      });

      if (Object.keys(errors).length > 0) {
        setConcentrationErrors(errors);
        return;
      }

      validSolutions = validSolutions.filter(s => !errors[s.id]);
    } else {
      validSolutions = solutions.filter(s => s.concentration && parseFloat(s.concentration) > 0);
      if (validSolutions.length === 0) return;
    }

    let transferVolumes: Array<{ solution: Solution; volume: number }> = [];
    let diluentVolume: number;
    let totalVolumeML: number;

    if (volumeMode === 'total') {
      totalVolumeML = inputVolumeML;

      if (concentrationMode === 'fold') {
        transferVolumes = validSolutions.map(solution => ({
          solution,
          volume: totalVolumeML / parseFloat(solution.concentration)
        }));
      } else if (concentrationMode === 'percentage') {
        transferVolumes = validSolutions.map(solution => ({
          solution,
          volume: (totalVolumeML * parseFloat(solution.concentration)) / 100
        }));
      } else if (concentrationMode === 'concentration') {
        transferVolumes = validSolutions.map((solution, index) => ({
          solution,
          volume: totalVolumeML / foldValues[index]
        }));
      }

      const totalTransferVolume = transferVolumes.reduce((sum, tv) => sum + tv.volume, 0);
      diluentVolume = totalVolumeML - totalTransferVolume;
    } else {
      const basalDiluentVolume = inputVolumeML;
      diluentVolume = basalDiluentVolume;

      if (concentrationMode === 'percentage') {
        const sumOfConcentrationPercentages = validSolutions.reduce((sum, solution) =>
          sum + (parseFloat(solution.concentration) / 100), 0
        );

        transferVolumes = validSolutions.map(solution => ({
          solution,
          volume: (parseFloat(solution.concentration) / 100) * basalDiluentVolume / (1 - sumOfConcentrationPercentages)
        }));
      } else if (concentrationMode === 'fold') {
        const sumOfInverseConcentrations = validSolutions.reduce((sum, solution) =>
          sum + (1 / parseFloat(solution.concentration)), 0
        );

        transferVolumes = validSolutions.map(solution => ({
          solution,
          volume: basalDiluentVolume / (1 - sumOfInverseConcentrations) / parseFloat(solution.concentration)
        }));
      } else if (concentrationMode === 'concentration') {
        const sumOfInverseFolds = foldValues.reduce((sum, fold) => sum + (1 / fold), 0);

        transferVolumes = validSolutions.map((solution, index) => ({
          solution,
          volume: basalDiluentVolume / (1 - sumOfInverseFolds) / foldValues[index]
        }));
      }

      const totalTransferVolume = transferVolumes.reduce((sum, tv) => sum + tv.volume, 0);
      totalVolumeML = basalDiluentVolume + totalTransferVolume;
    }

    setResults({
      transferVolumes,
      diluentVolume,
      totalVolumeML
    });
  }, [solutions, totalVolume, selectedUnit, concentrationMode, volumeMode]);

  const formatVolume = (volumeML: number, unit: VolumeUnit) => {
    const convertedVolume = volumeML / unit.toML;
    return convertedVolume < 0.01 ? convertedVolume.toExponential(2) : convertedVolume.toFixed(2);
  };

  const formatVolumeWithSmartUnit = (volumeML: number): { value: string; unit: string } => {
    const unitsInOrder = [
      { symbol: 'L', toML: 1000 },
      { symbol: 'mL', toML: 1 },
      { symbol: 'μL', toML: 0.001 },
      { symbol: 'nL', toML: 0.000001 },
      { symbol: 'pL', toML: 0.000000001 },
    ];

    for (const unit of unitsInOrder) {
      const convertedVolume = volumeML / unit.toML;
      if (convertedVolume >= 1) {
        const formattedValue = convertedVolume < 0.01 ? convertedVolume.toExponential(2) : convertedVolume.toFixed(2);
        return { value: formattedValue, unit: unit.symbol };
      }
    }

    const smallestUnit = unitsInOrder[unitsInOrder.length - 1];
    const convertedVolume = volumeML / smallestUnit.toML;
    const formattedValue = convertedVolume < 0.01 ? convertedVolume.toExponential(2) : convertedVolume.toFixed(2);
    return { value: formattedValue, unit: smallestUnit.symbol };
  };

  const concentrationSymbol = concentrationMode === 'fold' ? '×' : concentrationMode === 'percentage' ? '%' : 'M';
  const concentrationExample = concentrationMode === 'fold' ? '30×' : concentrationMode === 'percentage' ? '30%' : '30M';

  return (
    <div className="min-h-screen bg-background font-generic-sans">
      <header className="border-b bg-white/80 backdrop-blur-lg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/tools" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Tools
              </Link>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-bio-blue flex items-center justify-center text-white">
                  <Beaker className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">Mix Dilution Calculator</h1>
                  <p className="text-sm text-muted-foreground">Calculate multi-compound mixtures</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <Volume2 className="w-6 h-6 mr-3 text-blue-600" />
              Solution Setup
            </h2>

            <div className="mb-8 flex justify-center">
              <div className="relative bg-gray-100 rounded-xl p-1 shadow-inner w-full max-w-md">
                <div
                  className={`absolute top-1 bottom-1 bg-white rounded-lg shadow-md transition-all duration-300 ease-in-out ${
                    concentrationMode === 'fold' ? 'left-1 right-[66.666%]' :
                    concentrationMode === 'percentage' ? 'left-[33.333%] right-[33.333%]' :
                    'left-[66.666%] right-1'
                  }`}
                />
                <div className="relative flex">
                  <button
                    onClick={() => {
                      setConcentrationMode('fold');
                      setResults(null);
                    }}
                    className={`flex-1 py-3 text-sm font-medium rounded-lg transition-colors duration-300 relative z-10 text-center ${
                      concentrationMode === 'fold'
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Fold
                  </button>
                  <button
                    onClick={() => {
                      setConcentrationMode('percentage');
                      setResults(null);
                    }}
                    className={`flex-1 py-3 text-sm font-medium rounded-lg transition-colors duration-300 relative z-10 text-center ${
                      concentrationMode === 'percentage'
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Percentage
                  </button>
                  <button
                    onClick={() => {
                      setConcentrationMode('concentration');
                      setResults(null);
                    }}
                    className={`flex-1 py-3 text-sm font-medium rounded-lg transition-colors duration-300 relative z-10 text-center ${
                      concentrationMode === 'concentration'
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Concentration
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              {concentrationMode !== 'concentration' && (
                <div className="flex items-center space-x-2 mb-3">
                  <span className="text-sm text-gray-500 italic">
                    (Concentration eg. {concentrationExample})
                  </span>
                </div>
              )}
              {solutions.map((solution, index) => (
                <div key={solution.id}>
                  {concentrationMode === 'concentration' ? (
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-300 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-gray-700">
                          Solution {index + 1}
                        </span>
                        {solutions.length > 1 && (
                          <button
                            onClick={() => deleteSolution(solution.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete solution"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="flex gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Stock Concentration</label>
                          <div className="flex space-x-2">
                            <input
                              type="number"
                              value={solution.stockConcentration}
                              onChange={(e) => updateStockConcentration(solution.id, e.target.value)}
                              className="w-24 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                              min="0"
                              step="0.1"
                              placeholder="10"
                            />
                            <select
                              value={solution.stockUnit?.symbol}
                              onChange={(e) => {
                                const unit = allConcentrationUnits.find(u => u.symbol === e.target.value);
                                if (unit) updateStockUnit(solution.id, unit);
                              }}
                              className="w-16 px-1 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-sm"
                            >
                              <optgroup label="Molar">
                                {molarUnits.map(unit => (
                                  <option key={unit.symbol} value={unit.symbol}>{unit.symbol}</option>
                                ))}
                              </optgroup>
                              <optgroup label="Mass">
                                {massUnits.map(unit => (
                                  <option key={unit.symbol} value={unit.symbol}>{unit.symbol}</option>
                                ))}
                              </optgroup>
                            </select>
                          </div>
                        </div>

                        <div className="flex-1">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Final Concentration</label>
                          <div className="flex space-x-2">
                            <input
                              type="number"
                              value={solution.finalConcentration}
                              onChange={(e) => updateFinalConcentration(solution.id, e.target.value)}
                              className="w-24 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                              min="0"
                              step="0.1"
                              placeholder="1"
                            />
                            <select
                              value={solution.finalUnit?.symbol}
                              onChange={(e) => {
                                const unit = allConcentrationUnits.find(u => u.symbol === e.target.value);
                                if (unit) updateFinalUnit(solution.id, unit);
                              }}
                              className="w-16 px-1 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-sm"
                            >
                              <optgroup label="Molar">
                                {molarUnits.map(unit => (
                                  <option key={unit.symbol} value={unit.symbol}>{unit.symbol}</option>
                                ))}
                              </optgroup>
                              <optgroup label="Mass">
                                {massUnits.map(unit => (
                                  <option key={unit.symbol} value={unit.symbol}>{unit.symbol}</option>
                                ))}
                              </optgroup>
                            </select>
                          </div>
                        </div>
                      </div>

                      {concentrationErrors[solution.id] && (
                        <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-xs text-red-600">{concentrationErrors[solution.id]}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-300 transition-colors">
                      <div className="flex items-center space-x-2 flex-1">
                        <span className="text-sm font-medium text-gray-600 min-w-0">
                          Solution {index + 1}:
                        </span>
                        <input
                          type="number"
                          value={solution.concentration}
                          onChange={(e) => updateConcentration(solution.id, e.target.value)}
                          className="w-40 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          min="0.1"
                          step="0.1"
                          placeholder="1"
                        />
                        <span className={`font-bold text-gray-700 ${concentrationMode === 'fold' ? 'text-3xl' : 'text-xl'}`}>
                          {concentrationSymbol}
                        </span>
                      </div>
                      {solutions.length > 1 && (
                        <button
                          onClick={() => deleteSolution(solution.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete solution"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              <button
                onClick={addSolution}
                className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-blue-300 rounded-xl text-blue-600 hover:border-blue-400 hover:bg-blue-50 transition-all"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Add Solution</span>
              </button>
            </div>

            <div className="mb-6 flex justify-center">
              <div className="relative bg-gray-100 rounded-xl p-1 shadow-inner w-full">
                <div
                  className={`absolute top-1 bottom-1 bg-white rounded-lg shadow-md transition-all duration-300 ease-in-out ${
                    volumeMode === 'total' ? 'left-1 right-[50%]' : 'left-[50%] right-1'
                  }`}
                />
                <div className="relative flex">
                  <button
                    onClick={() => {
                      setVolumeMode('total');
                      setResults(null);
                    }}
                    className={`flex-1 py-3 text-sm font-medium rounded-lg transition-colors duration-300 relative z-10 text-center ${
                      volumeMode === 'total'
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Total Final Volume
                  </button>
                  <button
                    onClick={() => {
                      setVolumeMode('basal');
                      setResults(null);
                    }}
                    className={`flex-1 py-3 text-sm font-medium rounded-lg transition-colors duration-300 relative z-10 text-center ${
                      volumeMode === 'basal'
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Basal Diluent Volume
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                {volumeMode === 'total' ? 'Total Final Volume' : 'Basal Diluent Volume'}
              </label>
              <div className="flex space-x-3">
                <input
                  type="number"
                  value={totalVolume}
                  onChange={(e) => setTotalVolume(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Enter volume"
                  min="0"
                  step="0.1"
                />
                <select
                  value={selectedUnit.symbol}
                  onChange={(e) => setSelectedUnit(volumeUnits.find(u => u.symbol === e.target.value) || volumeUnits[1])}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white"
                >
                  {volumeUnits.map(unit => (
                    <option key={unit.symbol} value={unit.symbol}>
                      {unit.symbol}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={calculate}
              className="w-full mt-8 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center space-x-3"
            >
              <Calculator className="w-6 h-6" />
              <span>Calculate Dilution</span>
            </button>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <Calculator className="w-6 h-6 mr-3 text-emerald-600" />
              Results
            </h2>

            {results ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-700 mb-4">Solution Volumes</h3>
                  <div className="space-y-3">
                    {results.transferVolumes.map((tv, index) => (
                      <div key={tv.solution.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <div className="font-medium text-gray-700">
                          <div>Solution {index + 1}</div>
                          {concentrationMode === 'concentration' ? (
                            <div className="text-xs text-gray-500 mt-1">
                              {tv.solution.stockConcentration} {tv.solution.stockUnit?.symbol} → {tv.solution.finalConcentration} {tv.solution.finalUnit?.symbol}
                            </div>
                          ) : (
                            <div className="text-xs text-gray-500 mt-1">
                              ({tv.solution.concentration}{concentrationSymbol})
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-blue-600">
                            {(() => {
                              const smartFormatted = formatVolumeWithSmartUnit(tv.volume);
                              return `${smartFormatted.value} ${smartFormatted.unit}`;
                            })()}
                          </div>
                          {(() => {
                            const smartFormatted = formatVolumeWithSmartUnit(tv.volume);
                            return smartFormatted.unit !== 'mL' && (
                              <div className="text-sm text-gray-500">
                                ({formatVolume(tv.volume, volumeUnits[1])} mL)
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-700 mb-4">
                    {volumeMode === 'total' ? 'Diluent Volume' : 'Basal Diluent Volume'}
                  </h3>
                  <div className="p-6 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-600 mb-1">
                        {formatVolume(results.diluentVolume, selectedUnit)} {selectedUnit.symbol}
                      </div>
                      <div className="text-sm text-emerald-700 mt-2">
                        {results.diluentVolume < 0 ? 'Warning: Negative diluent volume!' :
                         volumeMode === 'total' ? 'Add this volume of diluent' : 'Basal diluent volume'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
                  <h4 className="font-medium text-gray-700 mb-3">Protocol Summary</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Total final volume:</span>
                      <span className="font-medium">{formatVolume(results.totalVolumeML, selectedUnit)} {selectedUnit.symbol}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total solution volume:</span>
                      <span className="font-medium">
                        {(() => {
                          const totalSolutionVolume = results.transferVolumes.reduce((sum, tv) => sum + tv.volume, 0);
                          const smartFormatted = formatVolumeWithSmartUnit(totalSolutionVolume);
                          return `${smartFormatted.value} ${smartFormatted.unit}`;
                        })()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{volumeMode === 'total' ? 'Diluent volume:' : 'Basal diluent volume:'}</span>
                      <span className="font-medium">{formatVolume(results.diluentVolume, selectedUnit)} {selectedUnit.symbol}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calculator className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 text-lg">Click "Calculate Dilution" to see results</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MixDilutionCalculatorPage;
