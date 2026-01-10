import React, { useState } from 'react';
import { ArrowLeft, Calculator, Beaker, FlaskConical, Droplets } from "lucide-react";
import { Link } from "react-router-dom";

type Concentration = {
  value: number | '';
  unit: string;
};

type DilutionStep = {
  initialConc: number;
  finalConc: number;
  stockVolume: number;
  diluentVolume: number;
  totalVolume: number;
};

type WorkingSolutionOption = '100x' | '10x' | 'custom' | 'none';

const CONCENTRATION_UNITS = [
  'mol/L (M)',
  'mmol/L (mM)',
  'µmol/L (µM)',
  'nmol/L (nM)',
  'mg/mL',
  'µg/mL',
  'ng/mL',
  'pg/mL'
];

const UNIT_CONVERSIONS: { [key: string]: number } = {
  'mol/L (M)': 1,
  'mmol/L (mM)': 1e-3,
  'µmol/L (µM)': 1e-6,
  'nmol/L (nM)': 1e-9,
  'mg/mL': 1,
  'µg/mL': 1e-3,
  'ng/mL': 1e-6,
  'pg/mL': 1e-9
};

function convertToBaseUnit(concentration: Concentration): number {
  const value = typeof concentration.value === 'string' ? 0 : concentration.value;
  return value * UNIT_CONVERSIONS[concentration.unit];
}

function isSameUnitType(unit1: string, unit2: string): boolean {
  const molarUnits = ['mol/L (M)', 'mmol/L (mM)', 'µmol/L (µM)', 'nmol/L (nM)'];
  const massUnits = ['mg/mL', 'µg/mL', 'ng/mL', 'pg/mL'];

  const getUnitType = (unit: string) => {
    if (molarUnits.includes(unit)) return 'molar';
    if (massUnits.includes(unit)) return 'mass';
    return 'unknown';
  };

  return getUnitType(unit1) === getUnitType(unit2);
}

function formatToTwoSigFigs(value: number): string {
  if (value === 0) return "0.0";
  
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  const factor = Math.pow(10, magnitude - 1);
  const rounded = Math.round(value / factor) * factor;
  
  // Determine how many decimal places we need
  const decimalPlaces = Math.max(0, 1 - magnitude);
  
  return rounded.toFixed(decimalPlaces);
}

function formatNumber(value: number): string {
  // Round to 2 decimal places
  const rounded = Math.round(value * 100) / 100;
  
  // Check if it's an integer
  if (Number.isInteger(rounded)) {
    return rounded.toString();
  }
  
  // Convert to string with 2 decimal places, then remove trailing zeros
  const formatted = rounded.toFixed(2).replace(/\.?0+$/, '');
  
  return formatted;
}

function formatVolume(value: number): string {
  // Round to 2 decimal places
  const rounded = Math.round(value * 100) / 100;
  
  // Check if it's an integer
  if (Number.isInteger(rounded)) {
    return rounded.toString();
  }
  
  // Convert to string with 2 decimal places, then remove trailing zeros
  const formatted = rounded.toFixed(2).replace(/\.?0+$/, '');
  
  return formatted;
}

function formatConcentration(value: number, unit: string): { value: number; unit: string } {
  const molarUnits = ['mol/L (M)', 'mmol/L (mM)', 'µmol/L (µM)', 'nmol/L (nM)'];
  const massUnits = ['mg/mL', 'µg/mL', 'ng/mL', 'pg/mL'];

  if (molarUnits.includes(unit)) {
    if (value >= 1) return { value, unit: 'mol/L (M)' };
    if (value >= 1e-3) return { value: value * 1e3, unit: 'mmol/L (mM)' };
    if (value >= 1e-6) return { value: value * 1e6, unit: 'µmol/L (µM)' };
    return { value: value * 1e9, unit: 'nmol/L (nM)' };
  }

  if (massUnits.includes(unit)) {
    if (value >= 1) return { value, unit: 'mg/mL' };
    if (value >= 1e-3) return { value: value * 1e3, unit: 'µg/mL' };
    if (value >= 1e-6) return { value: value * 1e6, unit: 'ng/mL' };
    return { value: value * 1e9, unit: 'pg/mL' };
  }

  return { value, unit };
}

function calculateAdditionalVolumePercentage(volume: number, lowVolumeSpeed: number = 1): number {
  const minVolume = 1;
  const maxVolume = 1000;
  const minPercentage = 5;
  const maxPercentage = 100;

  const clampedVolume = Math.max(minVolume, Math.min(maxVolume, volume));

  const p = lowVolumeSpeed;
  const b = 0.8; // Fixed high volume parameter
  
  const x1p = Math.pow(1, p) + b;
  const x2p = Math.pow(1000, p) + b;
  
  const a = 95 * (x1p * x2p)/(x2p - x1p);
  const c = 5 - a/x2p;

  const percentage = (a / (Math.pow(clampedVolume, p) + b)) + c;

  return clampedVolume === volume ? percentage : minPercentage;
}

function calculateDilutionSteps(
  initialConc: number,
  finalConc: number,
  minPipetteVolume: number,
  desiredVolume: number,
  lowVolumeSpeed: number = 1
): DilutionStep[] {
  // Step 1: Test if single dilution is possible
  // C1 * V1 = C2 * V2, where V1 = desiredVolume
  const singleDilutionStockVolume = (finalConc * desiredVolume) / initialConc;
  
  if (singleDilutionStockVolume >= minPipetteVolume) {
    // Single dilution is possible
    return [{
      initialConc,
      finalConc,
      stockVolume: singleDilutionStockVolume,
      diluentVolume: desiredVolume - singleDilutionStockVolume,
      totalVolume: desiredVolume
    }];
  }

  // Step 2: Find the minimum dilution factor needed
  let dilutionFactor = 10;
  let intermediateConc = initialConc / dilutionFactor;
  let testStockVolume = (finalConc * desiredVolume) / intermediateConc;

  while (testStockVolume < minPipetteVolume) {
    dilutionFactor *= 10;
    intermediateConc = initialConc / dilutionFactor;
    testStockVolume = (finalConc * desiredVolume) / intermediateConc;
  }

  // Step 3: Determine optimal dilution strategy
  const totalDilutionPower = Math.log10(dilutionFactor);
  const steps: DilutionStep[] = [];
  
  let currentConc = initialConc;
  let remainingPower = totalDilutionPower;

  // For standard plan: use fixed volumes when minPipetteVolume > 1
  if (minPipetteVolume > 1) {
    // Use 1:100 dilutions (10 + 990) when possible
    const hundredFoldSteps = Math.floor(remainingPower / 2);
    
    for (let i = 0; i < hundredFoldSteps; i++) {
      const nextConc = currentConc / 100;
      
      // Prevent over-dilution: stop if nextConc would be less than finalConc
      if (nextConc < finalConc) {
        break;
      }
      
      const stockVolume = 10;  // 10 µL stock
      const totalVolume = 1000; // 1000 µL total
      
      steps.push({
        initialConc: currentConc,
        finalConc: nextConc,
        stockVolume,
        diluentVolume: totalVolume - stockVolume, // 990 µL diluent
        totalVolume
      });
      
      currentConc = nextConc;
      remainingPower -= 2;
    }
  } else {
    // Use 1:1000 dilutions when minPipetteVolume <= 1
    const thousandFoldSteps = Math.floor(remainingPower / 3);
    
    for (let i = 0; i < thousandFoldSteps; i++) {
      const nextConc = currentConc / 1000;
      
      // Prevent over-dilution: stop if nextConc would be less than finalConc
      if (nextConc < finalConc) {
        break;
      }
      
      const stockVolume = minPipetteVolume;
      const totalVolume = stockVolume * 1000;
      
      steps.push({
        initialConc: currentConc,
        finalConc: nextConc,
        stockVolume,
        diluentVolume: totalVolume - stockVolume,
        totalVolume
      });
      
      currentConc = nextConc;
      remainingPower -= 3;
    }
  }

  // Handle remaining dilution based on remainder
  const remainder = Math.round(remainingPower);
  
  if (remainder === 1) {
    // Use 1:10 dilution
    const nextConc = currentConc / 10;
    
    // Only proceed if nextConc is greater than or equal to finalConc
    if (nextConc >= finalConc) {
      let stockVolume, totalVolume;
      
      if (minPipetteVolume > 1) {
        // Use fixed volumes: 100 + 900
        stockVolume = 100; // 100 µL stock
        totalVolume = 1000; // 1000 µL total
      } else {
        stockVolume = minPipetteVolume;
        totalVolume = stockVolume * 10;
      }
      
      steps.push({
        initialConc: currentConc,
        finalConc: nextConc,
        stockVolume,
        diluentVolume: totalVolume - stockVolume, // 900 µL diluent
        totalVolume
      });
      
      currentConc = nextConc;
    }
  } else if (remainder === 2) {
    // Use 1:100 dilution
    const nextConc = currentConc / 100;
    
    // Only proceed if nextConc is greater than or equal to finalConc
    if (nextConc >= finalConc) {
      let stockVolume, totalVolume;
      
      if (minPipetteVolume > 1) {
        // Use fixed volumes: 10 + 990
        stockVolume = 10; // 10 µL stock
        totalVolume = 1000; // 1000 µL total
      } else {
        stockVolume = minPipetteVolume;
        totalVolume = stockVolume * 100;
      }
      
      steps.push({
        initialConc: currentConc,
        finalConc: nextConc,
        stockVolume,
        diluentVolume: totalVolume - stockVolume, // 990 µL diluent
        totalVolume
      });
      
      currentConc = nextConc;
    }
  }

  // Step 4: Final dilution to exact concentration
  const finalStockVolume = (finalConc * desiredVolume) / currentConc;
  steps.push({
    initialConc: currentConc,
    finalConc,
    stockVolume: finalStockVolume,
    diluentVolume: desiredVolume - finalStockVolume,
    totalVolume: desiredVolume
  });

  return steps;
}

function calculateAlternativePlan(
  initialConc: number,
  finalConc: number,
  minPipetteVolume: number,
  desiredVolume: number
): DilutionStep[] {
  // Step 1: Convert target concentration to scientific notation a*10^b
  const targetConc = finalConc;
  
  // Convert to scientific notation
  let a = targetConc;
  let b = 0;
  
  // Normalize to get coefficient between 1-10
  while (a >= 10) {
    a /= 10;
    b += 1;
  }
  while (a < 1 && a > 0) {
    a *= 10;
    b -= 1;
  }
  
  // Step 2 & 3: Use C1V1 = C2V2 and increase b until V1 < 1500µL
  // C1 = intermediate concentration (a*10^b), V1 = calculated volume
  // C2 = initial concentration, V2 = minimum pipette volume
  let currentB = b;
  let intermediateConc = a * Math.pow(10, currentB);
  let v1 = (initialConc * minPipetteVolume) / intermediateConc;
  
  // Increase b until V1 < 1500µL
  while (v1 >= 1500 && currentB < 10) { // Add safety limit to prevent infinite loop
    currentB += 1;
    intermediateConc = a * Math.pow(10, currentB);
    v1 = (initialConc * minPipetteVolume) / intermediateConc;
  }
  
  const steps: DilutionStep[] = [];
  
  // Step 4: Create first dilution step to intermediate concentration
  if (v1 >= minPipetteVolume && intermediateConc < initialConc && v1 < 1500) {
    steps.push({
      initialConc: initialConc,
      finalConc: intermediateConc,
      stockVolume: minPipetteVolume,
      diluentVolume: v1 - minPipetteVolume,
      totalVolume: v1
    });
    
    // Step 5: Use alternative algorithm to dilute from intermediate to target
    // Since intermediate and target have same coefficient, calculate dilution factor
    const dilutionFactor = intermediateConc / targetConc;
    const n = Math.log10(dilutionFactor);
    
    let currentConc = intermediateConc;
    let remainingPower = n;
    
    // Divide n by 3 or 2 depending on minimum pipette volume
    if (minPipetteVolume <= 1) {
      // Use 1:1000 dilutions (divide by 3)
      const thousandFoldSteps = Math.floor(remainingPower / 3);
      
      for (let i = 0; i < thousandFoldSteps; i++) {
        const nextConc = currentConc / 1000;
        const stockVolume = minPipetteVolume;
        const totalVolume = stockVolume * 1000;
        
        steps.push({
          initialConc: currentConc,
          finalConc: nextConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
        
        currentConc = nextConc;
        remainingPower -= 3;
      }
    } else {
      // Use 1:100 dilutions (divide by 2)
      const hundredFoldSteps = Math.floor(remainingPower / 2);
      
      for (let i = 0; i < hundredFoldSteps; i++) {
        const nextConc = currentConc / 100;
        const stockVolume = 10;  // 10 µL stock
        const totalVolume = 1000; // 1000 µL total
        
        steps.push({
          initialConc: currentConc,
          finalConc: nextConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
        
        currentConc = nextConc;
        remainingPower -= 2;
      }
    }
    
    // Handle remainder like standard plan
    const remainder = Math.round(remainingPower);
    
    if (remainder === 1) {
      // Use 1:10 dilution
      const nextConc = currentConc / 10;
      let stockVolume, totalVolume;
      
      if (minPipetteVolume > 1) {
        stockVolume = 100; // 100 µL stock
        totalVolume = 1000; // 1000 µL total
      } else {
        stockVolume = minPipetteVolume;
        totalVolume = stockVolume * 10;
      }
      
      steps.push({
        initialConc: currentConc,
        finalConc: nextConc,
        stockVolume,
        diluentVolume: totalVolume - stockVolume,
        totalVolume
      });
      
      currentConc = nextConc;
    } else if (remainder === 2) {
      // Use 1:100 dilution
      const nextConc = currentConc / 100;
      let stockVolume, totalVolume;
      
      if (minPipetteVolume > 1) {
        stockVolume = 10; // 10 µL stock
        totalVolume = 1000; // 1000 µL total
      } else {
        stockVolume = minPipetteVolume;
        totalVolume = stockVolume * 100;
      }
      
      steps.push({
        initialConc: currentConc,
        finalConc: nextConc,
        stockVolume,
        diluentVolume: totalVolume - stockVolume,
        totalVolume
      });
      
      currentConc = nextConc;
    }
    
    // Only add final dilution step if current concentration is different from target
    // Use a small tolerance for floating point comparison
    const tolerance = 1e-15;
    if (Math.abs(currentConc - targetConc) > tolerance) {
      const finalStockVolume = (targetConc * desiredVolume) / currentConc;
      steps.push({
        initialConc: currentConc,
        finalConc: targetConc,
        stockVolume: finalStockVolume,
        diluentVolume: desiredVolume - finalStockVolume,
        totalVolume: desiredVolume
      });
    }
    
  } else {
    // If the alternative approach doesn't work, create a simple different approach
    // Use a different strategy: try 1:10 dilutions first, then adjust
    let currentConc = initialConc;
    
    // First, do 1:10 dilutions until we can make the final dilution
    while (true) {
      const testStockVolume = (finalConc * desiredVolume) / currentConc;
      
      if (testStockVolume >= minPipetteVolume) {
        // Can make final dilution
        steps.push({
          initialConc: currentConc,
          finalConc,
          stockVolume: testStockVolume,
          diluentVolume: desiredVolume - testStockVolume,
          totalVolume: desiredVolume
        });
        break;
      } else {
        // Need another 1:10 dilution
        const nextConc = currentConc / 10;
        const stockVolume = minPipetteVolume;
        const totalVolume = stockVolume * 10;
        
        steps.push({
          initialConc: currentConc,
          finalConc: nextConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
        
        currentConc = nextConc;
      }
    }
  }
  
  return steps;
}

function calculateAlternativePlan2(
  initialConc: number,
  finalConc: number,
  minPipetteVolume: number,
  desiredVolume: number
): DilutionStep[] {
  const steps: DilutionStep[] = [];
  let currentConc = initialConc;

  while (true) {
    // Step 1: Perform sequential dilution testing
    const tests = [
      { factor: 1, name: 'single' },
      { factor: 10, name: '1:10' },
      { factor: 100 / minPipetteVolume, name: `${minPipetteVolume}:100` },
      { factor: 100, name: '1:100' },
      { factor: 1000 / minPipetteVolume, name: `${minPipetteVolume}:1000` }
    ];

    let viableDilution = null;

    for (const test of tests) {
      if (test.factor <= 0) continue; // Skip invalid ratios
      
      const testConc = currentConc / test.factor;
      const testStockVolume = (finalConc * desiredVolume) / testConc;
      
      if (testStockVolume >= minPipetteVolume) {
        viableDilution = test;
        break;
      }
    }

    // Step 2: If minimum pipette volume:1000 dilution is insufficient, perform it and loop
    if (!viableDilution) {
      const dilutionFactor = 1000 / minPipetteVolume;
      if (dilutionFactor > 0) {
        const nextConc = currentConc / dilutionFactor;
        const stockVolume = minPipetteVolume;
        const totalVolume = 1000;
        
        steps.push({
          initialConc: currentConc,
          finalConc: nextConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
        
        currentConc = nextConc;
        continue;
      } else {
        // Fallback to 1:1000 if ratio is invalid
        const nextConc = currentConc / 1000;
        const stockVolume = minPipetteVolume;
        const totalVolume = stockVolume * 1000;
        
        steps.push({
          initialConc: currentConc,
          finalConc: nextConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
        
        currentConc = nextConc;
        continue;
      }
    }

    // Step 3: Complete the dilution series with viable dilution
    if (viableDilution.factor === 1) {
      // Direct single dilution
      const stockVolume = (finalConc * desiredVolume) / currentConc;
      steps.push({
        initialConc: currentConc,
        finalConc,
        stockVolume,
        diluentVolume: desiredVolume - stockVolume,
        totalVolume: desiredVolume
      });
      break;
    } else {
      // Intermediate dilution followed by final dilution
      const intermediateConc = currentConc / viableDilution.factor;
      
      if (viableDilution.name === '1:10') {
        // 1:10 dilution using minimum pipette volume
        const stockVolume = minPipetteVolume;
        const totalVolume = stockVolume * 10;
        
        steps.push({
          initialConc: currentConc,
          finalConc: intermediateConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
      } else if (viableDilution.name === '1:100') {
        // 1:100 dilution using minimum pipette volume
        const stockVolume = minPipetteVolume;
        const totalVolume = stockVolume * 100;
        
        steps.push({
          initialConc: currentConc,
          finalConc: intermediateConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
      } else if (viableDilution.name.includes(':')) {
        // Handle ratio-based dilutions
        const [stockPart, totalPart] = viableDilution.name.split(':').map(Number);
        const stockVolume = stockPart;
        const totalVolume = totalPart;
        
        steps.push({
          initialConc: currentConc,
          finalConc: intermediateConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
      } else {
        // Handle factor-based dilutions
        const stockVolume = minPipetteVolume;
        const totalVolume = stockVolume * viableDilution.factor;
        
        steps.push({
          initialConc: currentConc,
          finalConc: intermediateConc,
          stockVolume,
          diluentVolume: totalVolume - stockVolume,
          totalVolume
        });
      }
      
      // Final dilution step
      const finalStockVolume = (finalConc * desiredVolume) / intermediateConc;
      steps.push({
        initialConc: intermediateConc,
        finalConc,
        stockVolume: finalStockVolume,
        diluentVolume: desiredVolume - finalStockVolume,
        totalVolume: desiredVolume
      });
      break;
    }
  }

  return steps;
}

function calculateDilutionWithWorkingSolution(
  initialConc: number,
  finalConc: number,
  minPipetteVolume: number,
  desiredVolume: number,
  workingSolution: WorkingSolutionOption,
  workingSolutionCount: number,
  customWorkingSolution?: Concentration,
  lowVolumeSpeed: number = 1
): DilutionStep[] {
  let workingConc: number;
  
  if (workingSolution === 'custom' && customWorkingSolution) {
    workingConc = convertToBaseUnit(customWorkingSolution);
  } else {
    const workingFactor = workingSolution === '100x' ? 100 : 10;
    workingConc = finalConc * workingFactor;
  }
  
  // Calculate working solution volume needed
  const dilutionFactor = workingConc / finalConc;
  const baseWorkingVolume = desiredVolume / dilutionFactor;
  
  if (baseWorkingVolume < minPipetteVolume) {
    throw new Error('Working solution volume would be less than minimum pipette volume');
  }
  
  const adjustedBaseVolume = Math.ceil(baseWorkingVolume * (1 + calculateAdditionalVolumePercentage(baseWorkingVolume, lowVolumeSpeed) / 100));
  const workingVolume = adjustedBaseVolume * workingSolutionCount;
  
  // Calculate steps from stock to working solution
  const workingSolutionSteps = calculateDilutionSteps(
    initialConc,
    workingConc,
    minPipetteVolume,
    workingVolume,
    lowVolumeSpeed
  );

  // Add final step from working solution to final concentration
  const finalStep: DilutionStep = {
    initialConc: workingConc,
    finalConc,
    stockVolume: desiredVolume / dilutionFactor,
    diluentVolume: desiredVolume - (desiredVolume / dilutionFactor),
    totalVolume: desiredVolume
  };

  return [...workingSolutionSteps, finalStep];
}

function calculateAlternativePlanWithWorkingSolution(
  initialConc: number,
  finalConc: number,
  minPipetteVolume: number,
  desiredVolume: number,
  workingSolution: WorkingSolutionOption,
  workingSolutionCount: number,
  customWorkingSolution?: Concentration,
  lowVolumeSpeed: number = 1
): DilutionStep[] {
  let workingConc: number;
  
  if (workingSolution === 'custom' && customWorkingSolution) {
    workingConc = convertToBaseUnit(customWorkingSolution);
  } else {
    const workingFactor = workingSolution === '100x' ? 100 : 10;
    workingConc = finalConc * workingFactor;
  }
  
  // Calculate working solution volume needed
  const dilutionFactor = workingConc / finalConc;
  const baseWorkingVolume = desiredVolume / dilutionFactor;
  
  if (baseWorkingVolume < minPipetteVolume) {
    throw new Error('Working solution volume would be less than minimum pipette volume');
  }
  
  const adjustedBaseVolume = Math.ceil(baseWorkingVolume * (1 + calculateAdditionalVolumePercentage(baseWorkingVolume, lowVolumeSpeed) / 100));
  const workingVolume = adjustedBaseVolume * workingSolutionCount;
  
  // Use alternative plan to calculate steps from stock to working solution
  const workingSolutionSteps = calculateAlternativePlan(
    initialConc,
    workingConc,
    minPipetteVolume,
    workingVolume
  );

  // Add final step from working solution to final concentration
  const finalStep: DilutionStep = {
    initialConc: workingConc,
    finalConc,
    stockVolume: desiredVolume / dilutionFactor,
    diluentVolume: desiredVolume - (desiredVolume / dilutionFactor),
    totalVolume: desiredVolume
  };

  return [...workingSolutionSteps, finalStep];
}

function calculateAlternativePlan2WithWorkingSolution(
  initialConc: number,
  finalConc: number,
  minPipetteVolume: number,
  desiredVolume: number,
  workingSolution: WorkingSolutionOption,
  workingSolutionCount: number,
  customWorkingSolution?: Concentration,
  lowVolumeSpeed: number = 1
): DilutionStep[] {
  let workingConc: number;
  
  if (workingSolution === 'custom' && customWorkingSolution) {
    workingConc = convertToBaseUnit(customWorkingSolution);
  } else {
    const workingFactor = workingSolution === '100x' ? 100 : 10;
    workingConc = finalConc * workingFactor;
  }
  
  // Calculate working solution volume needed
  const dilutionFactor = workingConc / finalConc;
  const baseWorkingVolume = desiredVolume / dilutionFactor;
  
  if (baseWorkingVolume < minPipetteVolume) {
    throw new Error('Working solution volume would be less than minimum pipette volume');
  }
  
  const adjustedBaseVolume = Math.ceil(baseWorkingVolume * (1 + calculateAdditionalVolumePercentage(baseWorkingVolume, lowVolumeSpeed) / 100));
  const workingVolume = adjustedBaseVolume * workingSolutionCount;
  
  // Use alternative plan 2 to calculate steps from stock to working solution
  const workingSolutionSteps = calculateAlternativePlan2(
    initialConc,
    workingConc,
    minPipetteVolume,
    workingVolume
  );

  // Add final step from working solution to final concentration
  const finalStep: DilutionStep = {
    initialConc: workingConc,
    finalConc,
    stockVolume: desiredVolume / dilutionFactor,
    diluentVolume: desiredVolume - (desiredVolume / dilutionFactor),
    totalVolume: desiredVolume
  };

  return [...workingSolutionSteps, finalStep];
}

function calculateAllDilutionSteps(
  initialConc: number,
  finalConc: number,
  minPipetteVolume: number,
  desiredVolume: number,
  workingSolution: WorkingSolutionOption,
  workingSolutionCount: number,
  customWorkingSolution?: Concentration,
  lowVolumeSpeed: number = 1
): { standard: DilutionStep[], alternative: DilutionStep[], standardPlan2: DilutionStep[] } {
  let standardSteps: DilutionStep[];
  let alternativeSteps: DilutionStep[];
  let standardPlan2Steps: DilutionStep[];
  
  if (workingSolution === 'none') {
    // Direct dilution without working solution
    standardSteps = calculateDilutionSteps(initialConc, finalConc, minPipetteVolume, desiredVolume, lowVolumeSpeed);
    alternativeSteps = calculateAlternativePlan(initialConc, finalConc, minPipetteVolume, desiredVolume);
    standardPlan2Steps = calculateAlternativePlan2(initialConc, finalConc, minPipetteVolume, desiredVolume);
  } else {
    // With working solution - use dedicated working solution functions for each plan
    standardSteps = calculateDilutionWithWorkingSolution(
      initialConc,
      finalConc,
      minPipetteVolume,
      desiredVolume,
      workingSolution,
      workingSolutionCount,
      customWorkingSolution,
      lowVolumeSpeed
    );
    
    alternativeSteps = calculateAlternativePlanWithWorkingSolution(
      initialConc,
      finalConc,
      minPipetteVolume,
      desiredVolume,
      workingSolution,
      workingSolutionCount,
      customWorkingSolution,
      lowVolumeSpeed
    );
    
    standardPlan2Steps = calculateAlternativePlan2WithWorkingSolution(
      initialConc,
      finalConc,
      minPipetteVolume,
      desiredVolume,
      workingSolution,
      workingSolutionCount,
      customWorkingSolution,
      lowVolumeSpeed
    );
  }

  return { standard: standardSteps, alternative: alternativeSteps, standardPlan2: standardPlan2Steps };
}

function convertConcentration(
  concentration: Concentration,
  targetUnitType: 'molar' | 'mass',
  molarMassValue: number
): { value: number; unit: string } {
  const sourceUnitType = isSameUnitType(concentration.unit, 'mol/L (M)') ? 'molar' : 'mass';
  const value = typeof concentration.value === 'string' ? 0 : concentration.value;
  
  if (sourceUnitType === targetUnitType) {
    // No conversion needed, just return the value in base unit
    return {
      value: value * UNIT_CONVERSIONS[concentration.unit],
      unit: targetUnitType === 'molar' ? 'mol/L (M)' : 'mg/mL'
    };
  }
  
  // Convert to base unit first
  const baseValue = value * UNIT_CONVERSIONS[concentration.unit];
  
  if (sourceUnitType === 'molar' && targetUnitType === 'mass') {
    // Molar to mass: mol/L * molar_mass = mg/mL
    const convertedValue = baseValue * molarMassValue;
    return { value: convertedValue, unit: 'mg/mL' };
  } else if (sourceUnitType === 'mass' && targetUnitType === 'molar') {
    // Mass to molar: mg/mL / molar_mass = mol/L
    const convertedValue = baseValue / molarMassValue;
    return { value: convertedValue, unit: 'mol/L (M)' };
  }
  
  return { value: baseValue, unit: concentration.unit };
}

const MultiStepDilutionCalculatorPage = () => {
  const [initialConc, setInitialConc] = useState<Concentration>({ value: '', unit: 'mol/L (M)' });
  const [finalConc, setFinalConc] = useState<Concentration>({ value: '', unit: 'mol/L (M)' });
  const [molarMass, setMolarMass] = useState<number | ''>('');
  const [minPipetteVolume, setMinPipetteVolume] = useState<number | ''>('');
  const [desiredVolume, setDesiredVolume] = useState<number | ''>('');
  const [workingSolution, setWorkingSolution] = useState<WorkingSolutionOption>('none');
  const [workingSolutionCount, setWorkingSolutionCount] = useState(1);
  const [customWorkingSolution, setCustomWorkingSolution] = useState<Concentration>({ value: '', unit: 'mol/L (M)' });
  const [displayValue, setDisplayValue] = useState(1.4); // Set default to 1.4
  const [error, setError] = useState<string>('');
  const [dilutionResults, setDilutionResults] = useState<{ standard: DilutionStep[], alternative: DilutionStep[], standardPlan2: DilutionStep[] } | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState<'standard' | 'alternative' | 'standardPlan2'>('standard');
  const [resultsDisplayUnit, setResultsDisplayUnit] = useState<string>('');
  const [finalVehicleConcentration, setFinalVehicleConcentration] = useState<string>('');
  const [calculatedAliquotCount, setCalculatedAliquotCount] = useState<number>(1);

  // Convert display value to lowVolumeSpeed (p variable) with inverse relationship
  // When displayValue = 0.1, lowVolumeSpeed = 2.0
  // When displayValue = 2.0, lowVolumeSpeed = 0.1
  const lowVolumeSpeed = 2.1 - displayValue;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShowResults(false);

    const initialValue = typeof initialConc.value === 'string' ? 0 : initialConc.value;
    const finalValue = typeof finalConc.value === 'string' ? 0 : finalConc.value;
    const customValue = typeof customWorkingSolution.value === 'string' ? 0 : customWorkingSolution.value;
    const minPipetteVal = typeof minPipetteVolume === 'string' ? 0 : minPipetteVolume;
    const desiredVol = typeof desiredVolume === 'string' ? 0 : desiredVolume;
    const molarMassVal = typeof molarMass === 'string' ? 0 : molarMass;

    // Enforce maximum pipette volume of 10 µL
    if (minPipetteVal > 10) {
      setError('Minimum pipette volume cannot exceed 10 µL');
      return;
    }

    // Check if unit types are different and molar mass is needed
    const initialUnitType = isSameUnitType(initialConc.unit, 'mol/L (M)') ? 'molar' : 'mass';
    const finalUnitType = isSameUnitType(finalConc.unit, 'mol/L (M)') ? 'molar' : 'mass';
    
    if (initialUnitType !== finalUnitType && molarMassVal <= 0) {
      setError('Molar mass is required when converting between molar and mass concentration units');
      return;
    }

    if (workingSolution === 'custom' && !isSameUnitType(customWorkingSolution.unit, initialConc.unit)) {
      setError('Custom working solution must use the same unit type as the initial concentration');
      return;
    }

    // Convert initial concentration to match final concentration unit type if needed
    let convertedInitialConc: { value: number; unit: string };
    if (initialUnitType !== finalUnitType) {
      convertedInitialConc = convertConcentration(initialConc, finalUnitType, molarMassVal);
    } else {
      convertedInitialConc = {
        value: initialValue * UNIT_CONVERSIONS[initialConc.unit],
        unit: initialConc.unit
      };
    }
    
    const initialBaseConc = convertedInitialConc.value;
    const finalBaseConc = finalValue * UNIT_CONVERSIONS[finalConc.unit];
    const customBaseConc = customValue * UNIT_CONVERSIONS[customWorkingSolution.unit];

    if (finalBaseConc >= initialBaseConc) {
      setError('Final concentration must be lower than initial concentration');
      return;
    }

    if (workingSolution === 'custom') {
      if (customBaseConc >= initialBaseConc) {
        setError('Working solution concentration must be lower than initial concentration');
        return;
      }
      if (customBaseConc <= finalBaseConc) {
        setError('Working solution concentration must be higher than final concentration');
        return;
      }
    }

    if (initialValue <= 0 || finalValue <= 0) {
      setError('Concentrations must be greater than 0');
      return;
    }

    if (workingSolution === 'custom' && customValue <= 0) {
      setError('Working solution concentration must be greater than 0');
      return;
    }

    if (minPipetteVal <= 0) {
      setError('Minimum pipette volume must be greater than 0');
      return;
    }

    if (desiredVol <= 0) {
      setError('Desired volume must be greater than 0');
      return;
    }

    if (workingSolutionCount < 1) {
      setError('Number of working solutions must be at least 1');
      return;
    }

    try {
      const results = calculateAllDilutionSteps(
        initialBaseConc,
        finalBaseConc,
        minPipetteVal,
        desiredVol,
        workingSolution,
        workingSolutionCount,
        workingSolution === 'custom' ? { value: customValue, unit: customWorkingSolution.unit } : undefined,
        lowVolumeSpeed
      );
      
      if (results.standard.length === 0) {
        setError('Unable to calculate valid dilution steps. Try adjusting the minimum pipette volume.');
        return;
      }
      
      setDilutionResults(results);
      setResultsDisplayUnit(finalConc.unit);
      setCalculatedAliquotCount(workingSolutionCount);
      
      // Calculate final vehicle concentration
      const overallDilutionFactor = initialBaseConc / finalBaseConc;
      const vehicleConcentration = 100 / overallDilutionFactor;
      setFinalVehicleConcentration(formatToTwoSigFigs(vehicleConcentration));
      
      setShowResults(true);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    }
  };

  const renderDilutionTable = (steps: DilutionStep[], isAlternative: boolean = false) => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th className="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Step</th>
            <th className="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Initial Conc.</th>
            <th className="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Final Conc.</th>
            <th className="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transfer Volume</th>
            <th className="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diluent Volume</th>
            <th className="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Volume</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {steps.map((step, index) => {
            const isLastStep = index === steps.length - 1;
            const isDirectDilution = workingSolution === 'none';
            const isSecondLastStep = index === steps.length - 2;
            const hasWorkingSolution = workingSolution !== 'none';
            const needsGapBefore = hasWorkingSolution && (isSecondLastStep || isLastStep);
            
            // Determine gap text content
            let gapText = '';
            if (hasWorkingSolution && isSecondLastStep) {
              gapText = `Prepare ${calculatedAliquotCount} aliquot${calculatedAliquotCount > 1 ? 's' : ''} of working stock solution with overfill`;
            } else if (hasWorkingSolution && isLastStep) {
              gapText = 'Prepare working solution';
            }
            
            const initialConcFormatted = formatConcentration(step.initialConc, resultsDisplayUnit);
            const finalConcFormatted = formatConcentration(step.finalConc, resultsDisplayUnit);

            return (
              <>
                {needsGapBefore && (
                  <tr key={`gap-${index}`}>
                    <td colSpan={6} className="px-4 py-3 bg-blue-50 border-l-4 border-blue-400">
                      <div className="text-sm font-medium text-blue-800">
                        {gapText}
                      </div>
                    </td>
                  </tr>
                )}
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {isLastStep && isDirectDilution ? "Working solution" : `Step ${index + 1}`}
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {formatNumber(initialConcFormatted.value)} {initialConcFormatted.unit}
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {formatNumber(finalConcFormatted.value)} {finalConcFormatted.unit}
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{formatVolume(step.stockVolume)} µL</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{formatVolume(step.diluentVolume)} µL</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{formatVolume(step.totalVolume)} µL</div>
                </td>
              </tr>
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-background font-generic-sans">
      {/* Header */}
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
                <div className="w-10 h-10 rounded-xl bg-bio-pink flex items-center justify-center text-white">
                  <Droplets className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">Multi-Step Dilution Calculator</h1>
                  <p className="text-sm text-muted-foreground">Optimize dilution pathways</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-3 mb-3">
              <FlaskConical className="h-10 w-10 text-indigo-600" />
              Multi-step Dilution Calculator
            </h1>
            <p className="text-lg text-gray-600">
              Calculate optimal dilution steps for precise solution preparation
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-2xl p-8 mb-8 border border-gray-100">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Initial Concentration
                </label>
                <div className="flex rounded-lg shadow-sm">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={initialConc.value}
                    onChange={(e) =>
                      setInitialConc({ ...initialConc, value: e.target.value ? parseFloat(e.target.value) : '' })
                    }
                    className="flex-1 min-w-0 block w-full px-4 py-3 rounded-l-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                  <select
                    value={initialConc.unit}
                    onChange={(e) => setInitialConc({ ...initialConc, unit: e.target.value })}
                    className="inline-flex items-center px-4 py-3 rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 text-gray-700 text-sm font-medium"
                  >
                    {CONCENTRATION_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Desired Concentration
                </label>
                <div className="flex rounded-lg shadow-sm">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={finalConc.value}
                    onChange={(e) =>
                      setFinalConc({ ...finalConc, value: e.target.value ? parseFloat(e.target.value) : '' })
                    }
                    className="flex-1 min-w-0 block w-full px-4 py-3 rounded-l-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                  <select
                    value={finalConc.unit}
                    onChange={(e) => setFinalConc({ ...finalConc, unit: e.target.value })}
                    className="inline-flex items-center px-4 py-3 rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 text-gray-700 text-sm font-medium"
                  >
                    {CONCENTRATION_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Minimum Pipette Volume
                  </label>
                  <span className="text-sm text-gray-500">Maximum: 10 µL</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={minPipetteVolume}
                  onChange={(e) =>
                    setMinPipetteVolume(e.target.value ? parseFloat(e.target.value) : '')
                  }
                  className="block w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Desired Final Volume (µL)
                </label>
                <input
                  type="number"
                  min="0"
                  value={desiredVolume}
                  onChange={(e) =>
                    setDesiredVolume(e.target.value ? parseFloat(e.target.value) : '')
                  }
                  className="block w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mt-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Molar Mass (g/mol)
                </label>
                <div>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={molarMass}
                    onChange={(e) =>
                      setMolarMass(e.target.value ? parseFloat(e.target.value) : '')
                    }
                    className="block w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                  <p className="mt-2 text-sm text-gray-500">Required when converting between molar and mass units</p>
                </div>
              </div>

              <div className="flex items-start md:col-span-2">
                <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="ml-3">
                    <p className="text-sm text-purple-700">
                      By defaults: 1 : 100 dilution use → 10 µL + 990 µL diluent; 1 : 10 dilution use → 100 µL + 900 µL diluent. 
                      You may adjust the actual volumes as long as you keep the same ratios—the resulting dilutions will be identical. 
                      (eg. use 2 µL + 198 µL diluent for 1 : 100 dilution)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mt-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Working Stock Solution
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <label className="flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors border-gray-200 hover:border-indigo-300">
                    <input
                      type="radio"
                      value="none"
                      checked={workingSolution === 'none'}
                      onChange={(e) => setWorkingSolution(e.target.value as WorkingSolutionOption)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Direct Dilution</span>
                  </label>
                  <label className="flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors border-gray-200 hover:border-indigo-300">
                    <input
                      type="radio"
                      value="100x"
                      checked={workingSolution === '100x'}
                      onChange={(e) => setWorkingSolution(e.target.value as WorkingSolutionOption)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700">100x Working Stock</span>
                  </label>
                  <label className="flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors border-gray-200 hover:border-indigo-300">
                    <input
                      type="radio"
                      value="10x"
                      checked={workingSolution === '10x'}
                      onChange={(e) => setWorkingSolution(e.target.value as WorkingSolutionOption)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700">10x Working Stock</span>
                  </label>
                  <label className="flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors border-gray-200 hover:border-indigo-300">
                    <input
                      type="radio"
                      value="custom"
                      checked={workingSolution === 'custom'}
                      onChange={(e) => setWorkingSolution(e.target.value as WorkingSolutionOption)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Custom Working Stock</span>
                  </label>
                </div>
              </div>

              {workingSolution === 'custom' && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Custom Working Stock Solution Concentration
                  </label>
                  <div className="flex rounded-lg shadow-sm">
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={customWorkingSolution.value}
                      onChange={(e) =>
                        setCustomWorkingSolution({
                          ...customWorkingSolution,
                          value: e.target.value ? parseFloat(e.target.value) : ''
                        })
                      }
                      className="flex-1 min-w-0 block w-full px-4 py-3 rounded-l-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    />
                    <select
                      value={customWorkingSolution.unit}
                      onChange={(e) => setCustomWorkingSolution({ ...customWorkingSolution, unit: e.target.value })}
                      className="inline-flex items-center px-4 py-3 rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 text-gray-700 text-sm font-medium"
                    >
                      {CONCENTRATION_UNITS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Enter the desired concentration for your working solution
                  </p>
                </div>
              )}

              {workingSolution !== 'none' && (
                <div className="md:col-span-2">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Number of Aliquots
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={workingSolutionCount}
                        onChange={(e) => setWorkingSolutionCount(Math.max(1, parseInt(e.target.value)))}
                        className="block w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Overfill Volume ({displayValue.toFixed(2)})
                      </label>
                      <input
                        type="range"
                        min="0.1"
                        max="2"
                        step="0.05"
                        value={displayValue}
                        onChange={(e) => setDisplayValue(parseFloat(e.target.value))}
                        className="block w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Adjust overfill volume for each aliquot of working stock solution
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8">
              <button
                type="submit"
                className="w-full flex justify-center items-center py-4 px-6 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 transform hover:scale-105"
              >
                <Calculator className="h-5 w-5 mr-2" />
                Calculate Dilution Steps
              </button>
            </div>
          </form>

          {showResults && dilutionResults && (
            <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Beaker className="h-6 w-6 text-indigo-600" />
                  Dilution Steps
                </h2>
                <div className="flex items-center gap-6">
                  <div className="text-sm text-gray-600 w-32">
                    Vehicle concentration: {finalVehicleConcentration ? `${finalVehicleConcentration}%` : 'N/A'}
                  </div>
                  <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('standard')}
                    className={`px-4 py-4 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === 'standard'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Standard Plan 1
                  </button>
                  <button
                    onClick={() => setActiveTab('standardPlan2')}
                    className={`px-4 py-4 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === 'standardPlan2'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Standard Plan 2
                  </button>
                  <button
                    onClick={() => setActiveTab('alternative')}
                    className={`px-4 py-4 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === 'alternative'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Alternative Plan
                  </button>
                </div>
                </div>
              </div>
              
              {activeTab === 'standard' && renderDilutionTable(dilutionResults.standard)}
              {activeTab === 'alternative' && renderDilutionTable(dilutionResults.alternative, true)}
              {activeTab === 'standardPlan2' && renderDilutionTable(dilutionResults.standardPlan2, true)}
              
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MultiStepDilutionCalculatorPage;