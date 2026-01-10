import { useState } from "react";
import { Link } from "react-router-dom";
import * as SelectPrimitive from "@radix-ui/react-select";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { FlaskRound, Calculator, RotateCcw, AlertCircle, ChevronDown, Check, ArrowLeft } from "lucide-react";

const cn = (...inputs: (string | undefined | null | false)[]) => twMerge(clsx(inputs));

const formatNumber = (value: number, decimals: number = 4): string => {
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  if (absValue < 0.0001 || absValue >= 1000000) {
    return parseFloat(value.toExponential(decimals)).toString();
  }
  return parseFloat(value.toFixed(decimals)).toString();
};

type ConcentrationUnit = 'fM' | 'pM' | 'nM' | 'µM' | 'mM' | 'M' | 'fg/mL' | 'pg/mL' | 'ng/mL' | 'µg/mL' | 'mg/mL' | 'g/L';
type VolumeUnit = 'fL' | 'pL' | 'nL' | 'µL' | 'mL' | 'L';
type MassUnit = 'pg' | 'ng' | 'µg' | 'mg' | 'g';
type UnitType = 'molar' | 'mass';

interface CalculatorInput {
  C1: string; C1Unit: ConcentrationUnit;
  V1: string; V1Unit: VolumeUnit;
  C2: string; C2Unit: ConcentrationUnit;
  V2: string; V2Unit: VolumeUnit;
  Cf: string; CfUnit: ConcentrationUnit;
  Vf: string; VfUnit: VolumeUnit;
}

interface PowderCalculatorInput {
  C1: string; C1Unit: ConcentrationUnit;
  V1: string; V1Unit: VolumeUnit;
  Cf: string; CfUnit: ConcentrationUnit;
  Vf: string; VfUnit: VolumeUnit;
  m: string; mUnit: MassUnit;
  MW: string;
}

const concentrationUnits: { value: ConcentrationUnit; label: string; type: UnitType }[] = [
  { value: 'fM', label: 'fM', type: 'molar' },
  { value: 'pM', label: 'pM', type: 'molar' },
  { value: 'nM', label: 'nM', type: 'molar' },
  { value: 'µM', label: 'µM', type: 'molar' },
  { value: 'mM', label: 'mM', type: 'molar' },
  { value: 'M', label: 'M', type: 'molar' },
  { value: 'fg/mL', label: 'fg/mL', type: 'mass' },
  { value: 'pg/mL', label: 'pg/mL', type: 'mass' },
  { value: 'ng/mL', label: 'ng/mL', type: 'mass' },
  { value: 'µg/mL', label: 'µg/mL', type: 'mass' },
  { value: 'mg/mL', label: 'mg/mL', type: 'mass' },
  { value: 'g/L', label: 'g/L', type: 'mass' },
];

const volumeUnits: { value: VolumeUnit; label: string }[] = [
  { value: 'fL', label: 'fL' },
  { value: 'pL', label: 'pL' },
  { value: 'nL', label: 'nL' },
  { value: 'µL', label: 'µL' },
  { value: 'mL', label: 'mL' },
  { value: 'L', label: 'L' },
];

const massUnits: { value: MassUnit; label: string }[] = [
  { value: 'pg', label: 'pg' },
  { value: 'ng', label: 'ng' },
  { value: 'µg', label: 'µg' },
  { value: 'mg', label: 'mg' },
  { value: 'g', label: 'g' },
];

const getUnitType = (unit: ConcentrationUnit): UnitType => {
  const molarUnits: ConcentrationUnit[] = ['fM', 'pM', 'nM', 'µM', 'mM', 'M'];
  return molarUnits.includes(unit) ? 'molar' : 'mass';
};

const convertConcentrationToBase = (value: number, unit: ConcentrationUnit): number => {
  switch (unit) {
    case 'fM': return value * 1e-15;
    case 'pM': return value * 1e-12;
    case 'nM': return value * 1e-9;
    case 'µM': return value * 1e-6;
    case 'mM': return value * 1e-3;
    case 'M': return value;
    case 'fg/mL': return value / 1e12;
    case 'pg/mL': return value / 1e9;
    case 'ng/mL': return value / 1e6;
    case 'µg/mL': return value / 1000;
    case 'mg/mL': return value;
    case 'g/L': return value;
    default: return value;
  }
};

const convertConcentrationFromBase = (baseValue: number, unit: ConcentrationUnit): number => {
  switch (unit) {
    case 'fM': return baseValue / 1e-15;
    case 'pM': return baseValue / 1e-12;
    case 'nM': return baseValue / 1e-9;
    case 'µM': return baseValue / 1e-6;
    case 'mM': return baseValue / 1e-3;
    case 'M': return baseValue;
    case 'fg/mL': return baseValue * 1e12;
    case 'pg/mL': return baseValue * 1e9;
    case 'ng/mL': return baseValue * 1e6;
    case 'µg/mL': return baseValue * 1000;
    case 'mg/mL': return baseValue;
    case 'g/L': return baseValue;
    default: return baseValue;
  }
};

const convertVolumeToBase = (value: number, unit: VolumeUnit): number => {
  switch (unit) {
    case 'fL': return value / 1e12;
    case 'pL': return value / 1e9;
    case 'nL': return value / 1e6;
    case 'µL': return value / 1000;
    case 'mL': return value;
    case 'L': return value * 1000;
    default: return value;
  }
};

const convertVolumeFromBase = (baseValue: number, unit: VolumeUnit): number => {
  switch (unit) {
    case 'fL': return baseValue * 1e12;
    case 'pL': return baseValue * 1e9;
    case 'nL': return baseValue * 1e6;
    case 'µL': return baseValue * 1000;
    case 'mL': return baseValue;
    case 'L': return baseValue / 1000;
    default: return baseValue;
  }
};

const convertMassToBase = (value: number, unit: MassUnit, isMolar: boolean): number => {
  let mgValue: number;
  switch (unit) {
    case 'pg': mgValue = value / 1e9; break;
    case 'ng': mgValue = value / 1e6; break;
    case 'µg': mgValue = value / 1000; break;
    case 'mg': mgValue = value; break;
    case 'g': mgValue = value * 1000; break;
    default: mgValue = value;
  }
  return isMolar ? mgValue / 1000 : mgValue;
};

const convertMassFromBase = (baseValue: number, unit: MassUnit, isMolar: boolean): number => {
  const mgValue = isMolar ? baseValue * 1000 : baseValue;
  switch (unit) {
    case 'pg': return mgValue * 1e9;
    case 'ng': return mgValue * 1e6;
    case 'µg': return mgValue * 1000;
    case 'mg': return mgValue;
    case 'g': return mgValue / 1000;
    default: return mgValue;
  }
};

const TOLERANCE = 1e-9;

const parseValue = (str: string): number | null => {
  const trimmed = str.trim();
  if (trimmed === '') return null;
  const num = parseFloat(trimmed);
  return isNaN(num) ? null : num;
};

const isClose = (a: number, b: number, tol: number = TOLERANCE): boolean => {
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
};

const calculate = (input: CalculatorInput): { success: boolean; error?: string; computed?: Record<string, number>; computedFields?: string[] } => {
  const values = {
    C1: parseValue(input.C1), V1: parseValue(input.V1),
    C2: parseValue(input.C2), V2: parseValue(input.V2),
    Cf: parseValue(input.Cf), Vf: parseValue(input.Vf),
  };

  const unitTypes = { C1: getUnitType(input.C1Unit), C2: getUnitType(input.C2Unit), Cf: getUnitType(input.CfUnit) };
  const allTypes = [unitTypes.C1, unitTypes.C2, unitTypes.Cf];
  if (new Set(allTypes).size > 1) {
    return { success: false, error: 'All concentrations must use the same unit type (molar or mass).' };
  }

  const unknowns: string[] = [];
  for (const [key, val] of Object.entries(values)) {
    if (val === null) unknowns.push(key);
  }

  if (unknowns.length === 0) {
    return { success: false, error: 'Please leave at least one field empty to calculate.' };
  }
  if (unknowns.length > 2) {
    return { success: false, error: `Please leave at most two fields empty. Right now there are ${unknowns.length} unknowns.` };
  }

  const base: Record<string, number | null> = {
    C1: values.C1 !== null ? convertConcentrationToBase(values.C1, input.C1Unit) : null,
    V1: values.V1 !== null ? convertVolumeToBase(values.V1, input.V1Unit) : null,
    C2: values.C2 !== null ? convertConcentrationToBase(values.C2, input.C2Unit) : null,
    V2: values.V2 !== null ? convertVolumeToBase(values.V2, input.V2Unit) : null,
    Cf: values.Cf !== null ? convertConcentrationToBase(values.Cf, input.CfUnit) : null,
    Vf: values.Vf !== null ? convertVolumeToBase(values.Vf, input.VfUnit) : null,
  };

  const computed: Record<string, number> = {};
  const computedFields: string[] = [];

  const volumeKnownCount = [base.V1 !== null, base.V2 !== null, base.Vf !== null].filter(Boolean).length;
  if (volumeKnownCount === 3) {
    if (!isClose(base.V1! + base.V2!, base.Vf!, TOLERANCE * base.Vf!)) {
      return { success: false, error: 'Volumes are inconsistent: V1 + V2 must equal Vf.' };
    }
  } else if (volumeKnownCount === 2) {
    if (base.V1 === null && base.V2 !== null && base.Vf !== null) {
      base.V1 = base.Vf - base.V2;
      computed.V1 = convertVolumeFromBase(base.V1, input.V1Unit);
      computedFields.push('V1');
    } else if (base.V2 === null && base.V1 !== null && base.Vf !== null) {
      base.V2 = base.Vf - base.V1;
      computed.V2 = convertVolumeFromBase(base.V2, input.V2Unit);
      computedFields.push('V2');
    } else if (base.Vf === null && base.V1 !== null && base.V2 !== null) {
      base.Vf = base.V1 + base.V2;
      computed.Vf = convertVolumeFromBase(base.Vf, input.VfUnit);
      computedFields.push('Vf');
    }
  }

  const remainingUnknowns: string[] = [];
  for (const key of ['C1', 'V1', 'C2', 'V2', 'Cf', 'Vf']) {
    if (base[key] === null) remainingUnknowns.push(key);
  }

  for (const key of ['V1', 'V2', 'Vf']) {
    if (base[key] !== null && base[key]! < -TOLERANCE) {
      return { success: false, error: `Computed ${key} is negative. Check inputs.` };
    }
  }

  if (remainingUnknowns.length === 0) {
    const lhs = base.C1! * base.V1! + base.C2! * base.V2!;
    const rhs = base.Cf! * base.Vf!;
    if (!isClose(lhs, rhs, TOLERANCE * Math.max(Math.abs(lhs), Math.abs(rhs), 1))) {
      return { success: false, error: 'Values are inconsistent with mass balance (C1·V1 + C2·V2 ≠ Cf·Vf).' };
    }
    return { success: true, computed, computedFields };
  }

  if (remainingUnknowns.length === 1) {
    const unknown = remainingUnknowns[0];
    switch (unknown) {
      case 'Cf': {
        if (!base.Vf) return { success: false, error: 'Cannot compute Cf: Vf is zero.' };
        const cfBase = (base.C1! * base.V1! + base.C2! * base.V2!) / base.Vf!;
        computed.Cf = convertConcentrationFromBase(cfBase, input.CfUnit);
        computedFields.push('Cf');
        break;
      }
      case 'C1': {
        if (!base.V1) return { success: false, error: 'Cannot compute C1: V1 is zero.' };
        const c1Base = (base.Cf! * base.Vf! - base.C2! * base.V2!) / base.V1!;
        if (c1Base < -TOLERANCE) return { success: false, error: 'Computed C1 is negative.' };
        computed.C1 = convertConcentrationFromBase(Math.max(0, c1Base), input.C1Unit);
        computedFields.push('C1');
        break;
      }
      case 'C2': {
        if (!base.V2) return { success: false, error: 'Cannot compute C2: V2 is zero.' };
        const c2Base = (base.Cf! * base.Vf! - base.C1! * base.V1!) / base.V2!;
        if (c2Base < -TOLERANCE) return { success: false, error: 'Computed C2 is negative.' };
        computed.C2 = convertConcentrationFromBase(Math.max(0, c2Base), input.C2Unit);
        computedFields.push('C2');
        break;
      }
      case 'V1': {
        if (base.Vf !== null && base.V2 !== null) {
          base.V1 = base.Vf - base.V2;
          if (base.V1 < -TOLERANCE) return { success: false, error: 'V2 exceeds Vf.' };
          computed.V1 = convertVolumeFromBase(Math.max(0, base.V1), input.V1Unit);
          computedFields.push('V1');
        }
        break;
      }
      case 'V2': {
        if (base.Vf !== null && base.V1 !== null) {
          base.V2 = base.Vf - base.V1;
          if (base.V2 < -TOLERANCE) return { success: false, error: 'V1 exceeds Vf.' };
          computed.V2 = convertVolumeFromBase(Math.max(0, base.V2), input.V2Unit);
          computedFields.push('V2');
        }
        break;
      }
      case 'Vf': {
        if (base.V1 !== null && base.V2 !== null) {
          base.Vf = base.V1 + base.V2;
          computed.Vf = convertVolumeFromBase(base.Vf, input.VfUnit);
          computedFields.push('Vf');
        }
        break;
      }
    }
    return { success: true, computed, computedFields };
  }

  const unknownSet = new Set(remainingUnknowns);
  const unknownConcs = ['C1', 'C2', 'Cf'].filter(c => unknownSet.has(c));
  if (unknownConcs.length === 2) {
    return { success: false, error: 'Cannot solve for two concentrations uniquely. Provide one more concentration.' };
  }

  if (unknownSet.has('V1') && unknownSet.has('V2')) {
    const C1 = base.C1!, C2 = base.C2!, Cf = base.Cf!, Vf = base.Vf!;
    if (isClose(C1, C2, TOLERANCE)) {
      return { success: false, error: isClose(Cf, C1, TOLERANCE) ? 'Infinite solutions when C1=C2=Cf.' : 'Cannot reach different Cf when C1=C2.' };
    }
    const V1 = ((Cf - C2) / (C1 - C2)) * Vf;
    const V2 = Vf - V1;
    if (V1 < -TOLERANCE || V2 < -TOLERANCE) {
      return { success: false, error: 'Target Cf must be between C1 and C2.' };
    }
    computed.V1 = convertVolumeFromBase(Math.max(0, V1), input.V1Unit);
    computed.V2 = convertVolumeFromBase(Math.max(0, V2), input.V2Unit);
    computedFields.push('V1', 'V2');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('V1') && unknownSet.has('Vf')) {
    const C1 = base.C1!, C2 = base.C2!, Cf = base.Cf!, V2 = base.V2!;
    if (isClose(C1, Cf, TOLERANCE)) return { success: false, error: 'C1=Cf, infinite solutions.' };
    const V1 = ((Cf - C2) / (C1 - Cf)) * V2;
    const Vf = V1 + V2;
    if (V1 < -TOLERANCE || Vf < -TOLERANCE) return { success: false, error: 'No valid positive solution.' };
    computed.V1 = convertVolumeFromBase(Math.max(0, V1), input.V1Unit);
    computed.Vf = convertVolumeFromBase(Math.max(0, Vf), input.VfUnit);
    computedFields.push('V1', 'Vf');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('V2') && unknownSet.has('Vf')) {
    const C1 = base.C1!, C2 = base.C2!, Cf = base.Cf!, V1 = base.V1!;
    if (isClose(C2, Cf, TOLERANCE)) return { success: false, error: 'C2=Cf, infinite solutions.' };
    const V2 = ((Cf - C1) / (C2 - Cf)) * V1;
    const Vf = V1 + V2;
    if (V2 < -TOLERANCE || Vf < -TOLERANCE) return { success: false, error: 'No valid positive solution.' };
    computed.V2 = convertVolumeFromBase(Math.max(0, V2), input.V2Unit);
    computed.Vf = convertVolumeFromBase(Math.max(0, Vf), input.VfUnit);
    computedFields.push('V2', 'Vf');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('C1') && unknownSet.has('V2') && base.V1 !== null && base.Vf !== null) {
    const V2 = base.Vf - base.V1;
    if (V2 < -TOLERANCE) return { success: false, error: 'V1 exceeds Vf.' };
    base.V2 = Math.max(0, V2);
    computed.V2 = convertVolumeFromBase(base.V2, input.V2Unit);
    computedFields.push('V2');
    if (base.V1 === 0) return { success: false, error: 'V1 is zero.' };
    const C1 = (base.Cf! * base.Vf! - base.C2! * base.V2) / base.V1;
    if (C1 < -TOLERANCE) return { success: false, error: 'Computed C1 is negative.' };
    computed.C1 = convertConcentrationFromBase(Math.max(0, C1), input.C1Unit);
    computedFields.push('C1');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('C2') && unknownSet.has('V1') && base.V2 !== null && base.Vf !== null) {
    const V1 = base.Vf - base.V2;
    if (V1 < -TOLERANCE) return { success: false, error: 'V2 exceeds Vf.' };
    base.V1 = Math.max(0, V1);
    computed.V1 = convertVolumeFromBase(base.V1, input.V1Unit);
    computedFields.push('V1');
    if (base.V2 === 0) return { success: false, error: 'V2 is zero.' };
    const C2 = (base.Cf! * base.Vf! - base.C1! * base.V1) / base.V2;
    if (C2 < -TOLERANCE) return { success: false, error: 'Computed C2 is negative.' };
    computed.C2 = convertConcentrationFromBase(Math.max(0, C2), input.C2Unit);
    computedFields.push('C2');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('Cf') && unknownSet.has('V1') && base.V2 !== null && base.Vf !== null) {
    const V1 = base.Vf - base.V2;
    if (V1 < -TOLERANCE) return { success: false, error: 'V2 exceeds Vf.' };
    base.V1 = Math.max(0, V1);
    computed.V1 = convertVolumeFromBase(base.V1, input.V1Unit);
    computedFields.push('V1');
    if (base.Vf === 0) return { success: false, error: 'Vf is zero.' };
    const Cf = (base.C1! * base.V1 + base.C2! * base.V2) / base.Vf;
    computed.Cf = convertConcentrationFromBase(Cf, input.CfUnit);
    computedFields.push('Cf');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('Cf') && unknownSet.has('V2') && base.V1 !== null && base.Vf !== null) {
    const V2 = base.Vf - base.V1;
    if (V2 < -TOLERANCE) return { success: false, error: 'V1 exceeds Vf.' };
    base.V2 = Math.max(0, V2);
    computed.V2 = convertVolumeFromBase(base.V2, input.V2Unit);
    computedFields.push('V2');
    if (base.Vf === 0) return { success: false, error: 'Vf is zero.' };
    const Cf = (base.C1! * base.V1 + base.C2! * base.V2) / base.Vf;
    computed.Cf = convertConcentrationFromBase(Cf, input.CfUnit);
    computedFields.push('Cf');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('Cf') && unknownSet.has('Vf') && base.V1 !== null && base.V2 !== null) {
    const Vf = base.V1 + base.V2;
    base.Vf = Vf;
    computed.Vf = convertVolumeFromBase(Vf, input.VfUnit);
    computedFields.push('Vf');
    if (Vf === 0) return { success: false, error: 'Vf is zero.' };
    const Cf = (base.C1! * base.V1 + base.C2! * base.V2) / Vf;
    computed.Cf = convertConcentrationFromBase(Cf, input.CfUnit);
    computedFields.push('Cf');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('C1') && unknownSet.has('Vf') && base.V1 !== null && base.V2 !== null) {
    const Vf = base.V1 + base.V2;
    computed.Vf = convertVolumeFromBase(Vf, input.VfUnit);
    computedFields.push('Vf');
    if (base.V1 === 0) return { success: false, error: 'V1 is zero.' };
    const C1 = (base.Cf! * Vf - base.C2! * base.V2) / base.V1;
    if (C1 < -TOLERANCE) return { success: false, error: 'Computed C1 is negative.' };
    computed.C1 = convertConcentrationFromBase(Math.max(0, C1), input.C1Unit);
    computedFields.push('C1');
    return { success: true, computed, computedFields };
  }

  if (unknownSet.has('C2') && unknownSet.has('Vf') && base.V1 !== null && base.V2 !== null) {
    const Vf = base.V1 + base.V2;
    computed.Vf = convertVolumeFromBase(Vf, input.VfUnit);
    computedFields.push('Vf');
    if (base.V2 === 0) return { success: false, error: 'V2 is zero.' };
    const C2 = (base.Cf! * Vf - base.C1! * base.V1) / base.V2;
    if (C2 < -TOLERANCE) return { success: false, error: 'Computed C2 is negative.' };
    computed.C2 = convertConcentrationFromBase(Math.max(0, C2), input.C2Unit);
    computedFields.push('C2');
    return { success: true, computed, computedFields };
  }

  return { success: false, error: `Cannot solve for ${remainingUnknowns.join(', ')} with given inputs.` };
};

const calculatePowder = (input: PowderCalculatorInput): { success: boolean; error?: string; computed?: Record<string, number>; computedFields?: string[] } => {
  const c1Val = parseValue(input.C1), v1Val = parseValue(input.V1);
  const cfVal = parseValue(input.Cf), vfVal = parseValue(input.Vf);
  const mVal = parseValue(input.m), mwVal = parseValue(input.MW);

  const c1Type = getUnitType(input.C1Unit), cfType = getUnitType(input.CfUnit);
  if (c1Val !== null && cfVal !== null && c1Type !== cfType) {
    return { success: false, error: 'C1 and Cf must use the same unit type.' };
  }

  const isMolar = c1Val !== null ? c1Type === 'molar' : cfType === 'molar';
  if (isMolar && (mwVal === null || mwVal <= 0)) {
    return { success: false, error: 'For molar units, provide a valid molecular weight (MW).' };
  }

  let v1Base = v1Val !== null ? convertVolumeToBase(v1Val, input.V1Unit) : null;
  let vfBase = vfVal !== null ? convertVolumeToBase(vfVal, input.VfUnit) : null;
  if (isMolar) { v1Base = v1Base !== null ? v1Base / 1000 : null; vfBase = vfBase !== null ? vfBase / 1000 : null; }

  if (v1Base !== null && vfBase !== null && !isClose(v1Base, vfBase, 0.001)) {
    return { success: false, error: "V1 must equal Vf in powder mode." };
  }

  let vBase = v1Base ?? vfBase;
  const vIsUnknown = vBase === null;
  let c1Base = c1Val !== null ? convertConcentrationToBase(c1Val, input.C1Unit) : null;
  let cfBase = cfVal !== null ? convertConcentrationToBase(cfVal, input.CfUnit) : null;
  let mBase = mVal !== null ? convertMassToBase(mVal, input.mUnit, isMolar) : null;

  const unknowns: string[] = [];
  if (c1Base === null) unknowns.push('C1');
  if (cfBase === null) unknowns.push('Cf');
  if (vIsUnknown) unknowns.push('V');
  if (mBase === null) unknowns.push('m');

  if (unknowns.length === 0) return { success: false, error: 'Leave one field empty to solve.' };
  if (unknowns.length > 1) return { success: false, error: 'Leave only one field empty.' };

  const computed: Record<string, number> = {};
  const computedFields: string[] = [];
  const unknown = unknowns[0];

  if (unknown === 'm') {
    const deltaC = cfBase! - c1Base!;
    mBase = isMolar ? deltaC * vBase! * mwVal! : deltaC * vBase!;
    if (mBase < -TOLERANCE) return { success: false, error: 'Negative mass is impossible.' };
    computed['m'] = convertMassFromBase(Math.max(0, mBase), input.mUnit, isMolar);
    computedFields.push('m');
  } else if (unknown === 'Cf') {
    if (vBase! <= TOLERANCE) return { success: false, error: 'Volume must be positive.' };
    cfBase = isMolar ? c1Base! + mBase! / (mwVal! * vBase!) : c1Base! + mBase! / vBase!;
    if (cfBase < -TOLERANCE) return { success: false, error: 'Negative concentration is impossible.' };
    computed['Cf'] = convertConcentrationFromBase(Math.max(0, cfBase), input.CfUnit);
    computedFields.push('Cf');
  } else if (unknown === 'C1') {
    if (vBase! <= TOLERANCE) return { success: false, error: 'Volume must be positive.' };
    c1Base = isMolar ? cfBase! - mBase! / (mwVal! * vBase!) : cfBase! - mBase! / vBase!;
    if (c1Base < -TOLERANCE) return { success: false, error: 'Negative concentration is impossible.' };
    computed['C1'] = convertConcentrationFromBase(Math.max(0, c1Base), input.C1Unit);
    computedFields.push('C1');
  } else if (unknown === 'V') {
    const deltaC = cfBase! - c1Base!;
    if (Math.abs(deltaC) < TOLERANCE) return { success: false, error: 'Cannot solve V when C1=Cf.' };
    vBase = isMolar ? mBase! / (deltaC * mwVal!) : mBase! / deltaC;
    if (vBase <= TOLERANCE) return { success: false, error: 'Non-positive volume is impossible.' };
    const vMl = isMolar ? vBase * 1000 : vBase;
    computed['V1'] = convertVolumeFromBase(vMl, input.V1Unit);
    computed['Vf'] = convertVolumeFromBase(vMl, input.VfUnit);
    computedFields.push('V1', 'Vf');
  }

  return { success: true, computed, computedFields };
};

const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
      className
    )}
    {...props}
  />
);

const Button = ({ className, variant = "default", size = "default", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline"; size?: "default" | "lg" }) => {
  const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
  const variants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  };
  const sizes = { default: "h-10 px-4 py-2", lg: "h-11 rounded-md px-8" };
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
};

const Select = ({ value, onValueChange, children }: { value: string; onValueChange: (v: string) => void; children: React.ReactNode }) => (
  <SelectPrimitive.Root value={value} onValueChange={onValueChange}>{children}</SelectPrimitive.Root>
);
const SelectTrigger = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <SelectPrimitive.Trigger className={cn("flex h-10 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2", className)}>
    {children}
    <SelectPrimitive.Icon><ChevronDown className="h-4 w-4 opacity-50" /></SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
);
const SelectContent = ({ children }: { children: React.ReactNode }) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content className="relative z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80">
      <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
);
const SelectItem = ({ value, children }: { value: string; children: React.ReactNode }) => (
  <SelectPrimitive.Item value={value} className="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground">
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center"><SelectPrimitive.ItemIndicator><Check className="h-4 w-4" /></SelectPrimitive.ItemIndicator></span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
);
const SelectValue = SelectPrimitive.Value;

const ConcentrationUnitSelect = ({ value, onValueChange }: { value: ConcentrationUnit; onValueChange: (u: ConcentrationUnit) => void }) => {
  const [open, setOpen] = useState(false);
  const molarUnits = concentrationUnits.filter(u => u.type === "molar");
  const massConcentrationUnits = concentrationUnits.filter(u => u.type === "mass");
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button className="w-24 h-10 bg-muted border-0 font-mono justify-between px-3 flex items-center rounded-md">
          {value}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content className="z-50 w-auto p-0 bg-popover border border-border rounded-md shadow-md" align="end">
          <div className="grid grid-cols-2 gap-0">
            <div className="border-r border-border">
              <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50 border-b border-border">Molar</div>
              <div className="p-1">
                {molarUnits.map(unit => (
                  <button key={unit.value} onClick={() => { onValueChange(unit.value); setOpen(false); }}
                    className={cn("w-full px-3 py-1.5 text-left font-mono text-sm rounded-sm flex items-center justify-between transition-colors", value === unit.value ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
                    {unit.label}
                    {value === unit.value && <Check className="h-3 w-3" />}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50 border-b border-border">Mass</div>
              <div className="p-1">
                {massConcentrationUnits.map(unit => (
                  <button key={unit.value} onClick={() => { onValueChange(unit.value); setOpen(false); }}
                    className={cn("w-full px-3 py-1.5 text-left font-mono text-sm rounded-sm flex items-center justify-between transition-colors", value === unit.value ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
                    {unit.label}
                    {value === unit.value && <Check className="h-3 w-3" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};

const InputField = ({ label, value, unit, units, onValueChange, onUnitChange, isComputed, placeholder, isConcentration }: {
  label: string; value: string; unit: string; units: { value: string; label: string }[];
  onValueChange: (v: string) => void; onUnitChange: (u: string) => void;
  isComputed?: boolean; placeholder?: string; isConcentration?: boolean;
}) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{label}</label>
    <div className="flex gap-2 rounded-lg p-1 bg-input/50">
      <Input type="number" value={value} onChange={(e) => onValueChange(e.target.value)} placeholder={placeholder}
        className={cn("flex-1 bg-transparent border-0 font-mono text-lg focus-visible:ring-0 focus-visible:ring-offset-0", isComputed && "text-bio-teal font-semibold")} />
      {isConcentration ? (
        <ConcentrationUnitSelect value={unit as ConcentrationUnit} onValueChange={(u) => onUnitChange(u)} />
      ) : (
        <Select value={unit} onValueChange={onUnitChange}>
          <SelectTrigger className="w-20 bg-muted border-0 font-mono"><SelectValue /></SelectTrigger>
          <SelectContent>{units.map(u => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}</SelectContent>
        </Select>
      )}
    </div>
  </div>
);

const SolutionCard = ({ equationLabel, subtitle, concentration, concentrationUnit, volume, volumeUnit, onConcentrationChange, onConcentrationUnitChange, onVolumeChange, onVolumeUnitChange, computedFields, concField, volField, accentClass, textClass }: {
  equationLabel: React.ReactNode; subtitle: string; concentration: string; concentrationUnit: ConcentrationUnit; volume: string; volumeUnit: VolumeUnit;
  onConcentrationChange: (v: string) => void; onConcentrationUnitChange: (u: ConcentrationUnit) => void;
  onVolumeChange: (v: string) => void; onVolumeUnitChange: (u: VolumeUnit) => void;
  computedFields: string[]; concField: string; volField: string; accentClass: string; textClass: string;
}) => (
  <div className="relative">
    <div className={cn("absolute left-0 top-0 bottom-0 w-1 rounded-full", accentClass)} />
    <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 pl-6 ml-3 border border-border/50">
      <div className="mb-4">
        <h3 className={cn("text-xl font-bold font-mono", textClass)}>{equationLabel}</h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="space-y-4">
        <InputField label="Concentration" value={concentration} unit={concentrationUnit} units={concentrationUnits}
          onValueChange={onConcentrationChange} onUnitChange={(u) => onConcentrationUnitChange(u as ConcentrationUnit)}
          isComputed={computedFields.includes(concField)} placeholder="C" isConcentration />
        <InputField label="Volume" value={volume} unit={volumeUnit} units={volumeUnits}
          onValueChange={onVolumeChange} onUnitChange={(u) => onVolumeUnitChange(u as VolumeUnit)}
          isComputed={computedFields.includes(volField)} placeholder="V" />
      </div>
    </div>
  </div>
);

const PowderCard = ({ equationLabel, subtitle, mass, massUnit, molecularWeight, onMassChange, onMassUnitChange, onMWChange, computedFields, showMW, accentClass, textClass }: {
  equationLabel: React.ReactNode; subtitle: string; mass: string; massUnit: MassUnit; molecularWeight: string;
  onMassChange: (v: string) => void; onMassUnitChange: (u: MassUnit) => void; onMWChange: (v: string) => void;
  computedFields: string[]; showMW: boolean; accentClass: string; textClass: string;
}) => (
  <div className="relative">
    <div className={cn("absolute left-0 top-0 bottom-0 w-1 rounded-full", accentClass)} />
    <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 pl-6 ml-3 border border-border/50">
      <div className="mb-4">
        <h3 className={cn("text-xl font-bold font-mono", textClass)}>{equationLabel}</h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="space-y-4">
        <InputField label="Powder Mass" value={mass} unit={massUnit} units={massUnits}
          onValueChange={onMassChange} onUnitChange={(u) => onMassUnitChange(u as MassUnit)}
          isComputed={computedFields.includes('m')} placeholder="m" />
        {showMW && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Molecular Weight</label>
            <div className="flex gap-2 rounded-lg p-1 bg-input/50">
              <Input type="number" value={molecularWeight} onChange={(e) => onMWChange(e.target.value)} placeholder="MW"
                className="flex-1 bg-transparent border-0 font-mono text-lg focus-visible:ring-0 focus-visible:ring-offset-0" />
              <div className="flex items-center px-3 bg-muted rounded font-mono text-sm text-muted-foreground">g/mol</div>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

const ResultsSummary = ({ computedFields, computed, units }: { computedFields: string[]; computed: Record<string, number>; units: Record<string, string> }) => {
  if (computedFields.length === 0) return null;
  const fieldLabels: Record<string, string> = { C1: 'C1', V1: 'V1', C2: 'C2', V2: 'V2', Cf: 'Cf', Vf: 'Vf' };
  return (
    <div className="bg-bio-teal/10 border border-bio-teal/30 rounded-xl p-4">
      <h4 className="text-sm font-semibold text-bio-teal mb-3 uppercase tracking-wider">Computed Values</h4>
      <div className="flex flex-wrap gap-4">
        {computedFields.map(field => (
          <div key={field} className="flex items-baseline gap-2">
            <span className="text-bio-teal font-mono font-semibold">{fieldLabels[field]}</span>
            <span className="text-foreground font-mono text-lg">{formatNumber(computed[field])}</span>
            <span className="text-muted-foreground font-mono text-sm">{units[field]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const PowderSpikingSection = () => {
  const [state, setState] = useState<PowderCalculatorInput>({
    C1: '', C1Unit: 'µM', V1: '', V1Unit: 'mL', Cf: '', CfUnit: 'µM', Vf: '', VfUnit: 'mL', m: '', mUnit: 'mg', MW: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [computedFields, setComputedFields] = useState<string[]>([]);
  const [computed, setComputed] = useState<Record<string, number>>({});

  const updateField = <K extends keyof PowderCalculatorInput>(field: K, value: PowderCalculatorInput[K]) => {
    setState(prev => ({ ...prev, [field]: value }));
    setError(null); setComputedFields([]); setComputed({});
  };
  const updateVolume = (_: 'V1' | 'Vf', value: string) => {
    setState(prev => ({ ...prev, V1: value, Vf: value }));
    setError(null); setComputedFields([]); setComputed({});
  };
  const updateVolumeUnit = (_: 'V1Unit' | 'VfUnit', unit: VolumeUnit) => {
    setState(prev => ({ ...prev, V1Unit: unit, VfUnit: unit }));
    setError(null); setComputedFields([]); setComputed({});
  };

  const handleCalculate = () => {
    const result = calculatePowder(state);
    if (!result.success) { setError(result.error || 'Error'); setComputedFields([]); setComputed({}); return; }
    setError(null);
    const newComputed = result.computed || {};
    const fields = result.computedFields || [];
    setComputedFields(fields); setComputed(newComputed);
    const newState = { ...state };
    for (const field of fields) {
      const value = newComputed[field];
      if (value !== undefined) {
        (newState as Record<string, unknown>)[field] = formatNumber(value);
        if (field === 'V1' || field === 'Vf') { newState.V1 = formatNumber(value); newState.Vf = formatNumber(value); }
      }
    }
    setState(newState);
  };

  const handleReset = () => {
    setState({ C1: '', C1Unit: 'µM', V1: '', V1Unit: 'mL', Cf: '', CfUnit: 'µM', Vf: '', VfUnit: 'mL', m: '', mUnit: 'mg', MW: '' });
    setError(null); setComputedFields([]); setComputed({});
  };

  const isMolarMode = getUnitType(state.C1Unit) === 'molar' || getUnitType(state.CfUnit) === 'molar';
  const getResultLabel = (field: string) => {
    const value = computed[field];
    if (value === undefined) return '';
    switch (field) {
      case 'C1': return `Initial concentration: ${formatNumber(value)} ${state.C1Unit}`;
      case 'Cf': return `Final concentration: ${formatNumber(value)} ${state.CfUnit}`;
      case 'V1': case 'Vf': return `Volume: ${formatNumber(computed['V1'] || value)} ${state.V1Unit}`;
      case 'm': return `Powder mass: ${formatNumber(value)} ${state.mUnit}`;
      default: return '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-16">
      <p className="text-muted-foreground text-base font-medium mb-4 flex items-baseline gap-2">
        <span className="text-foreground text-2xl font-bold">Mixture with Powder</span>
        <span>- Leave 1 field empty to solve</span>
      </p>
      <div className="flex flex-col md:flex-row items-stretch gap-4 mb-8">
        <div className="flex-1">
          <SolutionCard equationLabel={<>C<sub className="text-xs">1</sub> · V</>} subtitle="Initial Solution" concentration={state.C1} concentrationUnit={state.C1Unit}
            volume={state.V1} volumeUnit={state.V1Unit} onConcentrationChange={v => updateField('C1', v)}
            onConcentrationUnitChange={u => updateField('C1Unit', u)} onVolumeChange={v => updateVolume('V1', v)}
            onVolumeUnitChange={u => updateVolumeUnit('V1Unit', u)} computedFields={computedFields} concField="C1" volField="V1" accentClass="bg-powder" textClass="text-powder" />
        </div>
        <div className="hidden md:flex items-start justify-center pt-5"><span className="text-3xl font-bold text-muted-foreground">+</span></div>
        <div className="flex-1">
          <PowderCard equationLabel="m" subtitle="Powder Added" mass={state.m} massUnit={state.mUnit}
            molecularWeight={state.MW} onMassChange={v => updateField('m', v)} onMassUnitChange={u => updateField('mUnit', u)}
            onMWChange={v => updateField('MW', v)} computedFields={computedFields} showMW={isMolarMode} accentClass="bg-powder" textClass="text-powder" />
        </div>
        <div className="hidden md:flex items-start justify-center pt-5"><span className="text-3xl font-bold text-muted-foreground">=</span></div>
        <div className="flex-1">
          <SolutionCard equationLabel={<>C<sub className="text-xs">f</sub> · V</>} subtitle="Final Solution" concentration={state.Cf} concentrationUnit={state.CfUnit}
            volume={state.Vf} volumeUnit={state.VfUnit} onConcentrationChange={v => updateField('Cf', v)}
            onConcentrationUnitChange={u => updateField('CfUnit', u)} onVolumeChange={v => updateVolume('Vf', v)}
            onVolumeUnitChange={u => updateVolumeUnit('VfUnit', u)} computedFields={computedFields} concField="Cf" volField="Vf" accentClass="bg-powder" textClass="text-powder" />
        </div>
      </div>
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3"><AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" /><p className="text-destructive text-sm">{error}</p></div>
        </div>
      )}
      {computedFields.length > 0 && (
        <div className="mb-6 p-4 bg-bio-teal/10 border border-bio-teal/30 rounded-xl"><p className="text-bio-teal font-medium text-sm">{getResultLabel(computedFields[0])}</p></div>
      )}
      <div className="flex justify-center gap-4">
        <Button onClick={handleCalculate} size="lg" className="px-8 font-semibold bg-powder hover:bg-powder/90"><Calculator className="w-5 h-5 mr-2" />Calculate</Button>
        <Button onClick={handleReset} variant="outline" size="lg" className="px-8"><RotateCcw className="w-5 h-5 mr-2" />Reset</Button>
      </div>
    </div>
  );
};

const SolutionMixturesCalculatorPage = () => {
  const [state, setState] = useState<CalculatorInput>({
    C1: '', C1Unit: 'µM', V1: '', V1Unit: 'µL', C2: '', C2Unit: 'µM', V2: '', V2Unit: 'µL', Cf: '', CfUnit: 'µM', Vf: '', VfUnit: 'µL'
  });
  const [error, setError] = useState<string | null>(null);
  const [computedFields, setComputedFields] = useState<string[]>([]);
  const [computed, setComputed] = useState<Record<string, number>>({});

  const updateField = <K extends keyof CalculatorInput>(field: K, value: CalculatorInput[K]) => {
    setState(prev => ({ ...prev, [field]: value }));
    setError(null); setComputedFields([]); setComputed({});
  };

  const handleCalculate = () => {
    const result = calculate(state);
    if (!result.success) { setError(result.error || 'Error'); setComputedFields([]); setComputed({}); return; }
    setError(null);
    const newComputed = result.computed || {};
    const fields = result.computedFields || [];
    setComputedFields(fields); setComputed(newComputed);
    const newState = { ...state };
    for (const field of fields) {
      const value = newComputed[field];
      if (value !== undefined) (newState as Record<string, unknown>)[field] = formatNumber(value);
    }
    setState(newState);
  };

  const handleReset = () => {
    setState({ C1: '', C1Unit: 'µM', V1: '', V1Unit: 'µL', C2: '', C2Unit: 'µM', V2: '', V2Unit: 'µL', Cf: '', CfUnit: 'µM', Vf: '', VfUnit: 'µL' });
    setError(null); setComputedFields([]); setComputed({});
  };

  const units = { C1: state.C1Unit, V1: state.V1Unit, C2: state.C2Unit, V2: state.V2Unit, Cf: state.CfUnit, Vf: state.VfUnit };

  return (
    <div className="min-h-screen bg-background font-generic-sans">
      <header className="border-b bg-white/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/tools" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Tools
              </Link>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-bio-teal flex items-center justify-center text-white">
                  <FlaskRound className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">Solution Mixtures Calculator</h1>
                  <p className="text-sm text-muted-foreground">Calculate concentration and volume for solution mixtures</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-muted-foreground text-base font-medium mb-4">Leave up to 2 fields empty to solve</p>
          <div className="flex flex-col md:flex-row items-stretch gap-4 mb-8">
            <div className="flex-1">
              <SolutionCard equationLabel={<>C<sub className="text-xs">1</sub> · V<sub className="text-xs">1</sub></>} subtitle="Solution 1" concentration={state.C1} concentrationUnit={state.C1Unit}
                volume={state.V1} volumeUnit={state.V1Unit} onConcentrationChange={v => updateField('C1', v)}
                onConcentrationUnitChange={u => updateField('C1Unit', u)} onVolumeChange={v => updateField('V1', v)}
                onVolumeUnitChange={u => updateField('V1Unit', u)} computedFields={computedFields} concField="C1" volField="V1" accentClass="bg-solution1" textClass="text-solution1" />
            </div>
            <div className="hidden md:flex items-start justify-center pt-5"><span className="text-3xl font-bold text-muted-foreground">+</span></div>
            <div className="flex-1">
              <SolutionCard equationLabel={<>C<sub className="text-xs">2</sub> · V<sub className="text-xs">2</sub></>} subtitle="Solution 2" concentration={state.C2} concentrationUnit={state.C2Unit}
                volume={state.V2} volumeUnit={state.V2Unit} onConcentrationChange={v => updateField('C2', v)}
                onConcentrationUnitChange={u => updateField('C2Unit', u)} onVolumeChange={v => updateField('V2', v)}
                onVolumeUnitChange={u => updateField('V2Unit', u)} computedFields={computedFields} concField="C2" volField="V2" accentClass="bg-solution2" textClass="text-solution2" />
            </div>
            <div className="hidden md:flex items-start justify-center pt-5"><span className="text-3xl font-bold text-muted-foreground">=</span></div>
            <div className="flex-1">
              <SolutionCard equationLabel={<>C<sub className="text-xs">f</sub> · V<sub className="text-xs">f</sub></>} subtitle="Final Mixture" concentration={state.Cf} concentrationUnit={state.CfUnit}
                volume={state.Vf} volumeUnit={state.VfUnit} onConcentrationChange={v => updateField('Cf', v)}
                onConcentrationUnitChange={u => updateField('CfUnit', u)} onVolumeChange={v => updateField('Vf', v)}
                onVolumeUnitChange={u => updateField('VfUnit', u)} computedFields={computedFields} concField="Cf" volField="Vf" accentClass="bg-final" textClass="text-final" />
            </div>
          </div>
          {error && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3"><AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" /><p className="text-destructive text-sm">{error}</p></div>
            </div>
          )}
          <div className="mb-6"><ResultsSummary computedFields={computedFields} computed={computed} units={units} /></div>
          <div className="flex justify-center gap-4">
            <Button onClick={handleCalculate} size="lg" className="px-8 font-semibold bg-solution1 hover:bg-solution1/90"><Calculator className="w-5 h-5 mr-2" />Calculate</Button>
            <Button onClick={handleReset} variant="outline" size="lg" className="px-8"><RotateCcw className="w-5 h-5 mr-2" />Reset</Button>
          </div>
          <PowderSpikingSection />
        </div>
      </main>
    </div>
  );
};

export default SolutionMixturesCalculatorPage;
