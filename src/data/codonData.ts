import { AminoAcid } from '../types';

export const aminoAcids: AminoAcid[] = [
  { name: 'Phenylalanine', abbreviation: 'Phe', codons: ['UUU', 'UUC'] },
  { name: 'Leucine', abbreviation: 'Leu', codons: ['UUA', 'UUG', 'CUU', 'CUC', 'CUA', 'CUG'] },
  { name: 'Serine', abbreviation: 'Ser', codons: ['UCU', 'UCC', 'UCA', 'UCG', 'AGU', 'AGC'] },
  { name: 'Tyrosine', abbreviation: 'Tyr', codons: ['UAU', 'UAC'] },
  { name: 'Cysteine', abbreviation: 'Cys', codons: ['UGU', 'UGC'] },
  { name: 'Tryptophan', abbreviation: 'Trp', codons: ['UGG'] },
  { name: 'Proline', abbreviation: 'Pro', codons: ['CCU', 'CCC', 'CCA', 'CCG'] },
  { name: 'Histidine', abbreviation: 'His', codons: ['CAU', 'CAC'] },
  { name: 'Glutamine', abbreviation: 'Gln', codons: ['CAA', 'CAG'] },
  { name: 'Arginine', abbreviation: 'Arg', codons: ['CGU', 'CGC', 'CGA', 'CGG', 'AGA', 'AGG'] },
  { name: 'Isoleucine', abbreviation: 'Ile', codons: ['AUU', 'AUC', 'AUA'] },
  { name: 'Methionine', abbreviation: 'Met', codons: ['AUG'] },
  { name: 'Threonine', abbreviation: 'Thr', codons: ['ACU', 'ACC', 'ACA', 'ACG'] },
  { name: 'Asparagine', abbreviation: 'Asn', codons: ['AAU', 'AAC'] },
  { name: 'Lysine', abbreviation: 'Lys', codons: ['AAA', 'AAG'] },
  { name: 'Valine', abbreviation: 'Val', codons: ['GUU', 'GUC', 'GUA', 'GUG'] },
  { name: 'Alanine', abbreviation: 'Ala', codons: ['GCU', 'GCC', 'GCA', 'GCG'] },
  { name: 'Aspartic acid', abbreviation: 'Asp', codons: ['GAU', 'GAC'] },
  { name: 'Glutamic acid', abbreviation: 'Glu', codons: ['GAA', 'GAG'] },
  { name: 'Glycine', abbreviation: 'Gly', codons: ['GGU', 'GGC', 'GGA', 'GGG'] },
];

export const nucleotides: Array<{ value: 'A' | 'U' | 'C' | 'G', color: string }> = [
  { value: 'A', color: 'from-pink-400 via-purple-500 to-indigo-600' }, // Magical Pink-Purple (181-269°)
  { value: 'U', color: 'from-cyan-400 via-blue-500 to-purple-600' }, // Dreamy Cyan-Blue (91-179°)
  { value: 'C', color: 'from-emerald-400 via-teal-500 to-cyan-600' }, // Ethereal Green-Teal (1-90°)
  { value: 'G', color: 'from-amber-400 via-orange-500 to-pink-600' }, // Sunset Gold-Pink (271-359°)
];