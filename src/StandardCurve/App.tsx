import React, { useState, useRef, useCallback, KeyboardEvent } from 'react';
import { Eraser, Merge, Trash2, Copy, RotateCcw } from 'lucide-react';
import StandardCurveGraph from './StandardCurveGraph';
import { InverseResult } from './curveFitting';

interface CellData {
  value: string;
  isColored: boolean;
  isNegative: boolean;
  isTest: boolean;
  isBlank: boolean;
}

interface MergeLabel {
  isDarkPurple: boolean;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  groupNumber: number;
}

interface DuplicateLabel {
  groupNumber: number;
}

interface MergedTableCell {
  value: string;
  isDarkPurple: boolean;
  groupNumber: number;
  originalRow: number;
  originalCol: number;
  isExtrapolated?: boolean;
}

interface StandardCurveRow {
  rfu: number;
  rfuCorrected: number;
  concentration: string;
  isReplicateGroup: boolean;
  groupNumber?: number;
  uniqueId: number | string;
}

function App() {
  const [selectionStart, setSelectionStart] = useState<{ row: number; col: number } | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<{ row: number; col: number } | null>(null);
  const [bottomSelectionStart, setBottomSelectionStart] = useState<{ row: number; col: number } | null>(null);
  const [bottomSelectionEnd, setBottomSelectionEnd] = useState<{ row: number; col: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isBottomDragging, setIsBottomDragging] = useState(false);
  const [cellData, setCellData] = useState<Record<string, CellData>>({});
  const [activeCell, setActiveCell] = useState<{ row: number; col: number } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isNegativeMode, setIsNegativeMode] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);
  const [isBlankMode, setIsBlankMode] = useState(false);
  const [isMergeMode, setIsMergeMode] = useState(false);
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);
  const [duplicateLabels, setDuplicateLabels] = useState<Record<string, DuplicateLabel>>({});
  const [nextDuplicateGroupNumber, setNextDuplicateGroupNumber] = useState(1);
  const [currentDuplicateGroupNumber, setCurrentDuplicateGroupNumber] = useState(1);
  const [lastCompletedDuplicateGroupNumber, setLastCompletedDuplicateGroupNumber] = useState(0);
  const [duplicateCtrlPressedAtStart, setDuplicateCtrlPressedAtStart] = useState(false);
  const [duplicateCmdPressedAtStart, setDuplicateCmdPressedAtStart] = useState(false);
  const [mergeLabels, setMergeLabels] = useState<Record<string, MergeLabel>>({});
  const [nextGroupNumber, setNextGroupNumber] = useState(1);
  const [currentGroupNumber, setCurrentGroupNumber] = useState(1);
  const [lastCompletedGroupNumber, setLastCompletedGroupNumber] = useState(0);
  const [isCtrlPressed, setIsCtrlPressed] = useState(false);
  const [ctrlPressedAtSelectionStart, setCtrlPressedAtSelectionStart] = useState(false);
  const [isCmdPressed, setIsCmdPressed] = useState(false);
  const [cmdPressedAtSelectionStart, setCmdPressedAtSelectionStart] = useState(false);
  const [mergedTable, setMergedTable] = useState<MergedTableCell[][]>([]);
  const [copyButtonStates, setCopyButtonStates] = useState<{
    copy: boolean;
    transpose: boolean;
  }>({ copy: false, transpose: false });
  const [standardCurveData, setStandardCurveData] = useState<StandardCurveRow[]>([]);
  const [concentrationInputs, setConcentrationInputs] = useState<Record<number, string>>({});
  const [curveMethod, setCurveMethod] = useState('log4p');
  const [concentrationAxisScale, setConcentrationAxisScale] = useState<'linear' | 'log2' | 'log10'>('linear');
  const [xAxisLabel, setXAxisLabel] = useState('');
  const [xAxisUnit, setXAxisUnit] = useState('');
  const [yAxisLabel, setYAxisLabel] = useState('');
  const [computedConcentrations, setComputedConcentrations] = useState<Record<string, InverseResult>>({});
  const [curveFitVersion, setCurveFitVersion] = useState(0);
  const [focusedConcentrationInput, setFocusedConcentrationInput] = useState<{ index: number; uniqueId: number | string } | null>(null);
  const [showSampleDataOnGraph, setShowSampleDataOnGraph] = useState(false);
  const [showLLOQULOQ, setShowLLOQULOQ] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const clickTimeoutRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ row: number; col: number } | null>(null);
  const currentCurveFitRef = useRef<{ predict: (x: number) => number; inverse: (y: number) => InverseResult; coeffs?: number[] } | null>(null);

  const handleFitUpdate = useCallback((fit: { predict: (x: number) => number; inverse: (y: number) => InverseResult; coeffs?: number[] } | null) => {
    currentCurveFitRef.current = fit;
    setCurveFitVersion(prev => prev + 1);
  }, []);

  // Helper function to convert comma decimals to dot decimals
  const formatNumberInput = (input: string): string => {
    return input.replace(/,/g, '.');
  };

  // Smart number formatter that only rounds infinite/repeating decimals
  // Shows full value for finite terminating decimals to avoid unnecessary rounding
  const getBlankAverage = useCallback((): number => {
    const blankValues: number[] = [];
    Object.entries(cellData).forEach(([, cell]) => {
      if (cell.isColored && cell.isBlank && cell.value) {
        const numValue = parseFloat(cell.value);
        if (!isNaN(numValue) && isFinite(numValue)) {
          blankValues.push(numValue);
        }
      }
    });

    if (blankValues.length === 0) return 0;

    const sum = blankValues.reduce((acc, val) => acc + val, 0);
    return sum / blankValues.length;
  }, [cellData]);

  const formatSmartDecimal = (value: number): string => {
    if (!isFinite(value)) return '';

    // Convert to string to analyze the decimal representation
    const str = value.toString();

    // Handle scientific notation - these are typically very large or very small numbers
    if (str.includes('e') || str.includes('E')) {
      // Check if we can represent it normally
      const normalStr = value.toFixed(20);
      const trimmed = normalStr.replace(/\.?0+$/, '');
      const decimalPart = trimmed.split('.')[1] || '';

      // If it has many decimal places, it's likely infinite/repeating
      if (decimalPart.length > 10) {
        return value.toFixed(4);
      }
      return trimmed;
    }

    // Check decimal places in the string representation
    const parts = str.split('.');
    if (parts.length === 1) {
      // No decimal part, return as is
      return str;
    }

    const decimalPart = parts[1];

    // If decimal representation is reasonable (10 or fewer digits), show the full value
    // This preserves values like 50.12345
    if (decimalPart.length <= 10) {
      // Clean up floating-point artifacts by converting to fixed precision
      // then removing trailing zeros
      const cleaned = value.toFixed(Math.min(decimalPart.length + 2, 15));
      return cleaned.replace(/\.?0+$/, '');
    }

    // For longer decimal representations (likely infinite/repeating or floating-point errors)
    // round to 4 decimal places
    return value.toFixed(4);
  };

  const clearColors = () => {
    const newCellData = { ...cellData };
    Object.keys(newCellData).forEach(key => {
      if (newCellData[key].isColored) {
        newCellData[key] = {
          ...newCellData[key],
          isColored: false,
          isNegative: false,
          isTest: false,
          isBlank: false
        };
      }
    });
    setCellData(newCellData);
    setIsNegativeMode(false);
    setIsTestMode(false);
    setIsBlankMode(false);
    setIsDuplicateMode(false);
    setIsMergeMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    setBottomSelectionStart(null);
    setBottomSelectionEnd(null);
    dragStartRef.current = null;
  };

  const clearAll = () => {
    setCellData({});
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    setBottomSelectionStart(null);
    setBottomSelectionEnd(null);
    setEditValue('');
    dragStartRef.current = null;
    setDuplicateLabels({});
    setNextDuplicateGroupNumber(1);
    setCurrentDuplicateGroupNumber(1);
    setLastCompletedDuplicateGroupNumber(0);
    setConcentrationInputs({});
    setMergeLabels({});
    setMergedTable([]);
    setNextGroupNumber(1);
    setCurrentGroupNumber(1);
    setLastCompletedGroupNumber(0);
    setIsNegativeMode(false);
    setIsTestMode(false);
    setIsBlankMode(false);
    setIsDuplicateMode(false);
    setIsMergeMode(false);
    setComputedConcentrations({});
    currentCurveFitRef.current = null;
  };

  // Check if a group forms a rectangular selection (excluding 2x2 which we treat as non-rectangular)
  const isGroupRectangular = (groupNumber: number) => {
    const groupCells: Array<{ row: number; col: number }> = [];
    
    Object.entries(mergeLabels).forEach(([cellKey, label]) => {
      if (label.groupNumber === groupNumber) {
        const [row, col] = cellKey.split('-').map(Number);
        groupCells.push({ row, col });
      }
    });

    if (groupCells.length === 0) return true;

    const minRow = Math.min(...groupCells.map(c => c.row));
    const maxRow = Math.max(...groupCells.map(c => c.row));
    const minCol = Math.min(...groupCells.map(c => c.col));
    const maxCol = Math.max(...groupCells.map(c => c.col));
    
    const expectedCells = (maxRow - minRow + 1) * (maxCol - minCol + 1);
    const isRectangular = groupCells.length === expectedCells;
    
    // Treat 2x2 rectangles as non-rectangular
    const is2x2 = (maxRow - minRow + 1) === 2 && (maxCol - minCol + 1) === 2 && groupCells.length === 4;
    
    return isRectangular && !is2x2;
  };

  // Update all labels in a group to be dark purple if the group is non-rectangular or 2x2
  const updateGroupLabelsForNonRectangular = () => {
    const newMergeLabels = { ...mergeLabels };
    let hasChanges = false;

    // Get all unique group numbers
    const groupNumbers = [...new Set(Object.values(mergeLabels).map(label => label.groupNumber))];

    groupNumbers.forEach(groupNumber => {
      if (!isGroupRectangular(groupNumber)) {
        // If group is non-rectangular or 2x2, make all cells in this group dark purple
        Object.entries(newMergeLabels).forEach(([cellKey, label]) => {
          if (label.groupNumber === groupNumber && !label.isDarkPurple) {
            newMergeLabels[cellKey] = {
              ...label,
              isDarkPurple: true
            };
            hasChanges = true;
          }
        });
      }
    });

    if (hasChanges) {
      setMergeLabels(newMergeLabels);
    }
  };

  // Get cells for a specific group
  const getGroupCells = (groupNumber: number): Array<{ row: number; col: number; label: MergeLabel; value: string; isExtrapolated: boolean }> => {
    const groupCells: Array<{ row: number; col: number; label: MergeLabel; value: string; isExtrapolated: boolean }> = [];

    Object.entries(mergeLabels).forEach(([cellKey, label]) => {
      if (label.groupNumber === groupNumber) {
        const [row, col] = cellKey.split('-').map(Number);
        const computedConcentration = computedConcentrations[cellKey];
        const displayValue = computedConcentration?.value !== null && computedConcentration?.value !== undefined
          ? formatSmartDecimal(computedConcentration.value)
          : 'N/A';

        groupCells.push({
          row,
          col,
          label,
          value: displayValue,
          isExtrapolated: computedConcentration?.isExtrapolated || false
        });
      }
    });

    return groupCells.sort((a, b) => a.row === b.row ? a.col - b.col : a.row - b.row);
  };

  // Simple horizontal merge - place new group table to the right of existing table
  const mergeTables = (existingTable: MergedTableCell[][], newGroupTable: MergedTableCell[][]): MergedTableCell[][] => {
    if (existingTable.length === 0) return newGroupTable;
    if (newGroupTable.length === 0) return existingTable;

    const mergedTable: MergedTableCell[][] = [];
    const maxRows = Math.max(existingTable.length, newGroupTable.length);

    for (let rowIndex = 0; rowIndex < maxRows; rowIndex++) {
      const mergedRow: MergedTableCell[] = [];
      
      // Add cells from existing table
      if (rowIndex < existingTable.length) {
        mergedRow.push(...existingTable[rowIndex]);
      } else {
        // Fill with empty cells if existing table has fewer rows
        const existingCols = existingTable[0]?.length || 0;
        for (let i = 0; i < existingCols; i++) {
          mergedRow.push({
            value: '',
            isDarkPurple: false,
            groupNumber: 0,
            originalRow: -1,
            originalCol: -1
          });
        }
      }
      
      // Add cells from new group table
      if (rowIndex < newGroupTable.length) {
        mergedRow.push(...newGroupTable[rowIndex]);
      } else {
        // Fill with empty cells if new table has fewer rows
        const newCols = newGroupTable[0]?.length || 0;
        for (let i = 0; i < newCols; i++) {
          mergedRow.push({
            value: '',
            isDarkPurple: false,
            groupNumber: 0,
            originalRow: -1,
            originalCol: -1
          });
        }
      }
      
      mergedTable.push(mergedRow);
    }

    return mergedTable;
  };

  // Rotate table 90 degrees clockwise
  const rotateTableClockwise = (table: MergedTableCell[][]): MergedTableCell[][] => {
    if (table.length === 0 || table[0].length === 0) return table;
    
    const rows = table.length;
    const cols = table[0].length;
    const rotatedTable: MergedTableCell[][] = [];
    
    // Create rotated table: original rows become columns (clockwise)
    for (let col = 0; col < cols; col++) {
      const newRow: MergedTableCell[] = [];
      for (let row = rows - 1; row >= 0; row--) {
        newRow.push(table[row][col]);
      }
      rotatedTable.push(newRow);
    }
    
    return rotatedTable;
  };

  // Rotate table 90 degrees counterclockwise
  const rotateTableCounterclockwise = (table: MergedTableCell[][]): MergedTableCell[][] => {
    if (table.length === 0 || table[0].length === 0) return table;
    
    const rows = table.length;
    const cols = table[0].length;
    const rotatedTable: MergedTableCell[][] = [];
    
    // Create rotated table: original columns become rows (counterclockwise)
    for (let col = cols - 1; col >= 0; col--) {
      const newRow: MergedTableCell[] = [];
      for (let row = 0; row < rows; row++) {
        newRow.push(table[row][col]);
      }
      rotatedTable.push(newRow);
    }
    
    return rotatedTable;
  };

  // Rotate table 180 degrees
  const rotateTable180 = (table: MergedTableCell[][]): MergedTableCell[][] => {
    if (table.length === 0 || table[0].length === 0) return table;
    
    const rotatedTable: MergedTableCell[][] = [];
    
    // Reverse both rows and columns
    for (let row = table.length - 1; row >= 0; row--) {
      const newRow: MergedTableCell[] = [];
      for (let col = table[row].length - 1; col >= 0; col--) {
        newRow.push(table[row][col]);
      }
      rotatedTable.push(newRow);
    }
    
    return rotatedTable;
  };

  // Detect dark purple position and determine rotation needed
  const getRotationForDarkPurple = (table: MergedTableCell[][]): number => {
    if (table.length === 0 || table[0].length === 0) return 0;
    
    // Find dark purple positions
    const darkPurplePositions: Array<{ row: number; col: number }> = [];
    
    table.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (cell.isDarkPurple) {
          darkPurplePositions.push({ row: rowIndex, col: colIndex });
        }
      });
    });
    
    if (darkPurplePositions.length === 0) return 0;
    
    // Check if dark purple forms a complete row
    const rows = table.length;
    const cols = table[0].length;
    
    // First check for complete rows with dark purple
    for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
      const darkPurpleCellsInRow = table[rowIndex].filter(cell => cell.isDarkPurple).length;
      const totalCellsInRow = table[rowIndex].length;
      
      // Check if this row has all or most dark purple cells (indicating it's the dark purple row)
      if (darkPurpleCellsInRow > 0 && darkPurpleCellsInRow === totalCellsInRow) {
        if (rowIndex === 0) {
          // Top row is dark purple - rotate 270° (counterclockwise) to make it leftmost column
          return 270;
        } else if (rowIndex === rows - 1) {
          // Bottom row is dark purple - rotate 90° (clockwise) to make it leftmost column
          return 90;
        } else {
          // Middle row is dark purple - rotate 180° to make it leftmost column
          return 180;
        }
      }
    }
    
    // Then check for complete columns with dark purple
    for (let colIndex = 0; colIndex < cols; colIndex++) {
      const darkPurpleCellsInCol = table.filter(row => row[colIndex] && row[colIndex].isDarkPurple).length;
      const totalCellsInCol = table.length;
      
      // Check if this column has all dark purple cells (indicating it's the dark purple column)
      if (darkPurpleCellsInCol > 0 && darkPurpleCellsInCol === totalCellsInCol) {
        if (colIndex === 0) {
          // Leftmost column is already dark purple - no rotation needed
          return 0;
        } else if (colIndex === cols - 1) {
          // Rightmost column is dark purple - rotate 180° to make it leftmost column
          return 180;
        } else {
          // Middle column is dark purple - rotate 90° (clockwise) to make it leftmost column
          return 90;
        }
      }
    }
    
    // If no complete row or column is found, check for partial matches
    // This handles cases where dark purple cells don't form a complete row/column
    
    // Check which row has the most dark purple cells
    let maxDarkPurpleInRow = 0;
    let darkPurpleRowIndex = -1;
    
    for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
      const darkPurpleCellsInRow = table[rowIndex].filter(cell => cell.isDarkPurple).length;
      if (darkPurpleCellsInRow > maxDarkPurpleInRow) {
        maxDarkPurpleInRow = darkPurpleCellsInRow;
        darkPurpleRowIndex = rowIndex;
      }
    }
    
    // Check which column has the most dark purple cells
    let maxDarkPurpleInCol = 0;
    let darkPurpleColIndex = -1;
    
    for (let colIndex = 0; colIndex < cols; colIndex++) {
      const darkPurpleCellsInCol = table.filter(row => row[colIndex] && row[colIndex].isDarkPurple).length;
      if (darkPurpleCellsInCol > maxDarkPurpleInCol) {
        maxDarkPurpleInCol = darkPurpleCellsInCol;
        darkPurpleColIndex = colIndex;
      }
    }
    
    // Decide based on which has more dark purple cells - row or column
    if (maxDarkPurpleInRow >= maxDarkPurpleInCol && darkPurpleRowIndex !== -1) {
      // Row-based rotation
      if (darkPurpleRowIndex === 0) {
        return 270; // Top row
      } else if (darkPurpleRowIndex === rows - 1) {
        return 90;  // Bottom row
      } else {
        return 180; // Middle row
      }
    } else if (darkPurpleColIndex !== -1) {
      // Column-based rotation
      if (darkPurpleColIndex === 0) {
        return 0;   // Already leftmost column
      } else if (darkPurpleColIndex === cols - 1) {
        return 180; // Rightmost column
      } else {
        return 90;  // Middle column
      }
    }
    
    return 0;
  };

  // Rotate table based on dark purple position to make it face left
  const rotateTableToLeft = (table: MergedTableCell[][]): MergedTableCell[][] => {
    if (table.length === 0) return table;

    // Check if this is a single column of dark purple cells - don't rotate
    if (table[0].length === 1 && table.every(row => row.length === 1 && row[0].isDarkPurple)) {
      return table;
    }

    const rotationAngle = getRotationForDarkPurple(table);
    
    switch (rotationAngle) {
      case 90:
        return rotateTableClockwise(table);
      case 180:
        return rotateTable180(table);
      case 270:
        return rotateTableCounterclockwise(table);
      default:
        return table; // No rotation needed
    }
  };

  // Generate table for a specific group
  const generateGroupTable = (groupNumber: number): MergedTableCell[][] => {
    const groupCells = getGroupCells(groupNumber);
    
    if (groupCells.length === 0) return [];

    const minRow = Math.min(...groupCells.map(c => c.row));
    const maxRow = Math.max(...groupCells.map(c => c.row));
    const minCol = Math.min(...groupCells.map(c => c.col));
    const maxCol = Math.max(...groupCells.map(c => c.col));
    
    const expectedCells = (maxRow - minRow + 1) * (maxCol - minCol + 1);
    const isRectangular = groupCells.length === expectedCells;
    const is2x2 = (maxRow - minRow + 1) === 2 && (maxCol - minCol + 1) === 2 && groupCells.length === 4;
    const shouldDisplayAsRectangular = isRectangular && !is2x2;

    let table: MergedTableCell[][];

    if (shouldDisplayAsRectangular) {
      // Create rectangular table maintaining original layout
      table = [];
      
      for (let row = minRow; row <= maxRow; row++) {
        const tableRow: MergedTableCell[] = [];
        for (let col = minCol; col <= maxCol; col++) {
          const cell = groupCells.find(c => c.row === row && c.col === col);
          if (cell) {
            tableRow.push({
              value: cell.value,
              isDarkPurple: cell.label.isDarkPurple,
              groupNumber: cell.label.groupNumber,
              originalRow: cell.row,
              originalCol: cell.col,
              isExtrapolated: cell.isExtrapolated
            });
          }
        }
        if (tableRow.length > 0) {
          table.push(tableRow);
        }
      }
    } else {
      // Create single row for non-rectangular selection or 2x2 rectangles
      const singleRow: MergedTableCell[] = groupCells.map(cell => ({
        value: cell.value,
        isDarkPurple: cell.label.isDarkPurple,
        groupNumber: cell.label.groupNumber,
        originalRow: cell.row,
        originalCol: cell.col,
        isExtrapolated: cell.isExtrapolated
      }));

      table = [singleRow];
    }

    // Rotate the table so dark purple row/column faces left
    return rotateTableToLeft(table);
  };

  const generateMergedTable = () => {
    // Get all unique group numbers in order
    const groupNumbers = [...new Set(Object.values(mergeLabels).map(label => label.groupNumber))].sort((a, b) => a - b);
    
    if (groupNumbers.length === 0) {
      setMergedTable([]);
      return;
    }

    // Start with the first group
    let mergedResult = generateGroupTable(groupNumbers[0]);

    // Process subsequent groups - always merge horizontally
    for (let i = 1; i < groupNumbers.length; i++) {
      const currentGroupNumber = groupNumbers[i];
      
      // Generate and rotate the current group table
      const currentGroupTable = generateGroupTable(currentGroupNumber);
      
      // Always merge to the right side
      mergedResult = mergeTables(mergedResult, currentGroupTable);
    }

    setMergedTable(mergedResult);
  };

  // Copy merged table data to clipboard
  const copyMergedTable = () => {
    if (mergedTable.length === 0) return;

    let copyText = '';
    for (let row = 0; row < mergedTable.length; row++) {
      for (let col = 0; col < mergedTable[row].length; col++) {
        copyText += mergedTable[row][col].value || '';
        if (col < mergedTable[row].length - 1) copyText += '\t';
      }
      if (row < mergedTable.length - 1) copyText += '\n';
    }
    
    navigator.clipboard.writeText(copyText).then(() => {
      setCopyButtonStates(prev => ({ ...prev, copy: true }));
      setTimeout(() => {
        setCopyButtonStates(prev => ({ ...prev, copy: false }));
      }, 1000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  // Copy merged table data transposed to clipboard
  const copyMergedTableTransposed = () => {
    if (mergedTable.length === 0) return;

    // Find the maximum number of columns
    const maxCols = Math.max(...mergedTable.map(row => row.length));
    
    let copyText = '';
    for (let col = 0; col < maxCols; col++) {
      for (let row = 0; row < mergedTable.length; row++) {
        const cellValue = mergedTable[row][col]?.value || '';
        copyText += cellValue;
        if (row < mergedTable.length - 1) copyText += '\t';
      }
      if (col < maxCols - 1) copyText += '\n';
    }
    
    navigator.clipboard.writeText(copyText).then(() => {
      setCopyButtonStates(prev => ({ ...prev, transpose: true }));
      setTimeout(() => {
        setCopyButtonStates(prev => ({ ...prev, transpose: false }));
      }, 1000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  // Update merged table whenever merge labels change
  React.useEffect(() => {
    if (Object.keys(mergeLabels).length > 0) {
      generateMergedTable();
    } else {
      setMergedTable([]);
    }
  }, [mergeLabels, cellData]);

  // Update group labels for non-rectangular groups whenever merge labels change
  React.useEffect(() => {
    if (Object.keys(mergeLabels).length > 0) {
      updateGroupLabelsForNonRectangular();
    }
  }, [mergeLabels]);

  // Handle global key events for CTRL tracking
  React.useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Control') {
        setIsCtrlPressed(true);
      } else if (e.key === 'Meta') { // Command key on Mac
        setIsCmdPressed(true);
      }
    };

    const handleKeyUp = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Control') {
        setIsCtrlPressed(false);
      } else if (e.key === 'Meta') { // Command key on Mac
        setIsCmdPressed(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const getSelectedCells = (isBottom = false) => {
    const start = isBottom ? bottomSelectionStart : selectionStart;
    const end = isBottom ? bottomSelectionEnd : selectionEnd;
    
    if (!start || !end) return new Set<string>();

    const startRow = Math.min(start.row, end.row);
    const endRow = Math.max(start.row, end.row);
    const startCol = Math.min(start.col, end.col);
    const endCol = Math.max(start.col, end.col);

    const selectedCells = new Set<string>();
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        selectedCells.add(`${row}-${col}`);
      }
    }
    return selectedCells;
  };

  const computeConcentrationForSamples = useCallback(() => {
    if (!currentCurveFitRef.current || !currentCurveFitRef.current.inverse) {
      return;
    }

    const blankAvg = getBlankAverage();
    const newComputedConcentrations: Record<string, InverseResult> = {};

    Object.entries(cellData).forEach(([cellKey, cell]) => {
      if (cell.isColored && cell.isTest && cell.value) {
        const sampleValue = parseFloat(cell.value);
        if (!isNaN(sampleValue) && isFinite(sampleValue)) {
          try {
            const blankCorrectedValue = sampleValue - blankAvg;
            const result = currentCurveFitRef.current!.inverse(blankCorrectedValue);
            newComputedConcentrations[cellKey] = result;
          } catch (error) {
            console.error(`Error computing concentration for ${cellKey}:`, error);
          }
        }
      }
    });

    setComputedConcentrations(newComputedConcentrations);
  }, [cellData, getBlankAverage]);

  const handleMouseDown = (rowIndex: number, colIndex: number, e: React.MouseEvent) => {
    if (e.button !== 0) return;

    if (isNegativeMode || isTestMode || isBlankMode) {
      setSelectionStart({ row: rowIndex, col: colIndex });
      setSelectionEnd({ row: rowIndex, col: colIndex });
      setIsDragging(true);

      if (clickTimeoutRef.current !== null) {
        window.clearTimeout(clickTimeoutRef.current);
        clickTimeoutRef.current = null;
      }
    } else if (isDuplicateMode) {
      if (!isCellStandard(rowIndex, colIndex)) {
        return;
      }

      setSelectionStart({ row: rowIndex, col: colIndex });
      setSelectionEnd({ row: rowIndex, col: colIndex });
      setIsDragging(true);

      const isModifierPressed = isCtrlPressed || isCmdPressed;
      setDuplicateCtrlPressedAtStart(isCtrlPressed);
      setDuplicateCmdPressedAtStart(isCmdPressed);

      if (isModifierPressed && lastCompletedDuplicateGroupNumber > 0) {
        setCurrentDuplicateGroupNumber(lastCompletedDuplicateGroupNumber);
      } else {
        setCurrentDuplicateGroupNumber(nextDuplicateGroupNumber);
      }
    } else {
      if (e.shiftKey && dragStartRef.current) {
        setSelectionEnd({ row: rowIndex, col: colIndex });
      } else {
        dragStartRef.current = { row: rowIndex, col: colIndex };
        setSelectionStart({ row: rowIndex, col: colIndex });
        setSelectionEnd({ row: rowIndex, col: colIndex });
        setActiveCell({ row: rowIndex, col: colIndex });
        setEditValue(cellData[`${rowIndex}-${colIndex}`]?.value || '');
        setIsDragging(true);
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    }
  };

  const handleBottomMouseDown = (rowIndex: number, colIndex: number, e: React.MouseEvent) => {
    if (e.button !== 0) return;
    
    if (isMergeMode) {
      setBottomSelectionStart({ row: rowIndex, col: colIndex });
      setBottomSelectionEnd({ row: rowIndex, col: colIndex });
      setIsBottomDragging(true);
      
      // Capture CTRL state at the moment of selection start
      const isModifierPressed = isCtrlPressed || isCmdPressed;
      setCtrlPressedAtSelectionStart(isCtrlPressed);
      setCmdPressedAtSelectionStart(isCmdPressed);
      
      // Determine group number based on CTRL key state
      if (isModifierPressed && lastCompletedGroupNumber > 0) {
        // If CTRL is pressed and we have a previous group, use that group number
        setCurrentGroupNumber(lastCompletedGroupNumber);
      } else {
        // Otherwise, use the next available group number
        setCurrentGroupNumber(nextGroupNumber);
      }
    } else {
      setBottomSelectionStart({ row: rowIndex, col: colIndex });
      setBottomSelectionEnd({ row: rowIndex, col: colIndex });
      setIsBottomDragging(true);
    }
    
    // Clear top table selection when selecting in bottom table
    setSelectionStart(null);
    setSelectionEnd(null);
  };

  const handleMouseEnter = (rowIndex: number, colIndex: number) => {
    if (isDragging) {
      if (isNegativeMode || isTestMode || isBlankMode) {
        setSelectionEnd({ row: rowIndex, col: colIndex });
      } else if (isDuplicateMode) {
        if (isCellStandard(rowIndex, colIndex)) {
          setSelectionEnd({ row: rowIndex, col: colIndex });
        }
      } else {
        setSelectionEnd({ row: rowIndex, col: colIndex });
        setActiveCell(null);
      }
    }
  };

  const handleBottomMouseEnter = (rowIndex: number, colIndex: number) => {
    if (isBottomDragging) {
      setBottomSelectionEnd({ row: rowIndex, col: colIndex });
    }
  };

  const handleMouseUp = (rowIndex: number, colIndex: number) => {
    if (isNegativeMode || isTestMode || isBlankMode) {
      if (isDragging) {
        const selectedCells = getSelectedCells();
        const newCellData = { ...cellData };

        selectedCells.forEach(cell => {
          const currentData = newCellData[cell] || { value: '', isColored: false, isNegative: false, isTest: false, isBlank: false };
          newCellData[cell] = {
            value: currentData.value,
            isColored: !currentData.isColored,
            isNegative: isNegativeMode,
            isTest: isTestMode,
            isBlank: isBlankMode
          };
        });

        setCellData(newCellData);
        setIsDragging(false);
        setSelectionStart(null);
        setSelectionEnd(null);
      } else {
        clickTimeoutRef.current = window.setTimeout(() => {
          const cellKey = `${rowIndex}-${colIndex}`;
          setCellData(prev => {
            const currentData = prev[cellKey] || { value: '', isColored: false, isNegative: false, isTest: false, isBlank: false };
            return {
              ...prev,
              [cellKey]: {
                value: currentData.value,
                isColored: !currentData.isColored,
                isNegative: isNegativeMode,
                isTest: isTestMode,
                isBlank: isBlankMode
              }
            };
          });
        }, 50);
      }
    } else if (isDuplicateMode && isDragging && selectionStart && selectionEnd) {
      const startRow = Math.min(selectionStart.row, selectionEnd.row);
      const endRow = Math.max(selectionStart.row, selectionEnd.row);
      const startCol = Math.min(selectionStart.col, selectionEnd.col);
      const endCol = Math.max(selectionStart.col, selectionEnd.col);

      let allCellsAreStandard = true;
      for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
          if (!isCellStandard(row, col)) {
            allCellsAreStandard = false;
            break;
          }
        }
        if (!allCellsAreStandard) break;
      }

      if (allCellsAreStandard) {
        const newDuplicateLabels = { ...duplicateLabels };
        const groupNumber = currentDuplicateGroupNumber;

        for (let row = startRow; row <= endRow; row++) {
          for (let col = startCol; col <= endCol; col++) {
            const cellKey = `${row}-${col}`;
            newDuplicateLabels[cellKey] = {
              groupNumber: groupNumber
            };
          }
        }

        setDuplicateLabels(newDuplicateLabels);
        setLastCompletedDuplicateGroupNumber(groupNumber);

        const wasModifierPressed = duplicateCtrlPressedAtStart || duplicateCmdPressedAtStart;
        if (!wasModifierPressed) {
          setNextDuplicateGroupNumber(groupNumber + 1);
        }
      }

      setIsDragging(false);
      setSelectionStart(null);
      setSelectionEnd(null);
    } else {
      setIsDragging(false);
    }
  };

  const handleBottomMouseUp = () => {
    if (isMergeMode && bottomSelectionStart && bottomSelectionEnd) {
      // Apply merge labels based on selection
      const startRow = Math.min(bottomSelectionStart.row, bottomSelectionEnd.row);
      const endRow = Math.max(bottomSelectionStart.row, bottomSelectionEnd.row);
      const startCol = Math.min(bottomSelectionStart.col, bottomSelectionEnd.col);
      const endCol = Math.max(bottomSelectionStart.col, bottomSelectionEnd.col);

      const newMergeLabels = { ...mergeLabels };
      const groupNumber = currentGroupNumber;

      // Check if selection is single row or single column
      const isSingleRow = startRow === endRow;
      const isSingleColumn = startCol === endCol;
      const shouldAllBeDarkPurple = isSingleRow || isSingleColumn;

      // Determine the position of the first selected cell
      let firstCellPosition: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
      
      if (bottomSelectionStart.row === startRow && bottomSelectionStart.col === startCol) {
        firstCellPosition = 'top-left';
      } else if (bottomSelectionStart.row === startRow && bottomSelectionStart.col === endCol) {
        firstCellPosition = 'top-right';
      } else if (bottomSelectionStart.row === endRow && bottomSelectionStart.col === startCol) {
        firstCellPosition = 'bottom-left';
      } else {
        firstCellPosition = 'bottom-right';
      }

      // Check if this is the first selection for this group number
      const isFirstSelectionForGroup = !Object.values(mergeLabels).some(label => label.groupNumber === groupNumber);

      // Apply labels to all selected cells
      for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
          const cellKey = `${row}-${col}`;
          let isDarkPurple = false;

          const wasModifierPressed = ctrlPressedAtSelectionStart || cmdPressedAtSelectionStart;
          if (wasModifierPressed) {
            // If CTRL was pressed, all cells get light purple (isDarkPurple = false)
            isDarkPurple = false;
          } else if (shouldAllBeDarkPurple) {
            // If single row or column, all cells get dark purple
            isDarkPurple = true;
          } else if (isFirstSelectionForGroup) {
            // For the first selection of a group, apply dark purple to the edge based on first cell position
            switch (firstCellPosition) {
              case 'top-left':
                isDarkPurple = row === startRow; // Top row
                break;
              case 'top-right':
                isDarkPurple = col === endCol; // Right column
                break;
              case 'bottom-left':
                isDarkPurple = col === startCol; // Left column
                break;
              case 'bottom-right':
                isDarkPurple = row === endRow; // Bottom row
                break;
            }
          }
          // For subsequent selections in the same group, isDarkPurple remains false

          newMergeLabels[cellKey] = {
            isDarkPurple,
            position: firstCellPosition,
            groupNumber: groupNumber
          };
        }
      }

      setMergeLabels(newMergeLabels);
      setLastCompletedGroupNumber(groupNumber);

      // Update next group number only if CTRL was not pressed at selection start
      const wasModifierPressed = ctrlPressedAtSelectionStart || cmdPressedAtSelectionStart;
      if (!wasModifierPressed) {
        setNextGroupNumber(groupNumber + 1);
      }
    }
    
    setIsBottomDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isNegativeMode && !isTestMode && !isBlankMode && !isMergeMode && !isDuplicateMode && e.key === 'Backspace' && !activeCell && (selectionStart || selectionEnd)) {
      e.preventDefault();
      const selectedCells = getSelectedCells();
      const newCellData = { ...cellData };

      selectedCells.forEach(cell => {
        if (newCellData[cell]) {
          newCellData[cell] = {
            ...newCellData[cell],
            value: ''
          };
        }
      });

      setCellData(newCellData);
    }
  };

  const handleCopy = useCallback((e: ClipboardEvent) => {
    e.preventDefault();

    // Always prioritize bottom table selection for copying
    if (bottomSelectionStart && bottomSelectionEnd) {
      const startRow = Math.min(bottomSelectionStart.row, bottomSelectionEnd.row);
      const endRow = Math.max(bottomSelectionStart.row, bottomSelectionEnd.row);
      const startCol = Math.min(bottomSelectionStart.col, bottomSelectionEnd.col);
      const endCol = Math.max(bottomSelectionStart.col, bottomSelectionEnd.col);

      let copyText = '';
      for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
          const cellKey = `${row}-${col}`;
          const computedValue = computedConcentrations[cellKey];
          if (computedValue?.value !== null && computedValue?.value !== undefined) {
            copyText += formatSmartDecimal(computedValue.value);
            if (computedValue.isExtrapolated) {
              copyText += ' (extrapolated)';
            }
          } else {
            copyText += 'N/A';
          }
          if (col < endCol) copyText += '\t';
        }
        if (row < endRow) copyText += '\n';
      }
      navigator.clipboard.writeText(copyText);
    } else if (!isNegativeMode && !isTestMode && !isBlankMode && !isMergeMode && selectionStart && selectionEnd) {
      // Only allow copying from top table when not in any mode
      const startRow = Math.min(selectionStart.row, selectionEnd.row);
      const endRow = Math.max(selectionStart.row, selectionEnd.row);
      const startCol = Math.min(selectionStart.col, selectionEnd.col);
      const endCol = Math.max(selectionStart.col, selectionEnd.col);

      let copyText = '';
      for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
          copyText += cellData[`${row}-${col}`]?.value || '';
          if (col < endCol) copyText += '\t';
        }
        if (row < endRow) copyText += '\n';
      }
      navigator.clipboard.writeText(copyText);
    }
  }, [bottomSelectionStart, bottomSelectionEnd, selectionStart, selectionEnd, cellData, isNegativeMode, isTestMode, isMergeMode, computedConcentrations]);

  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    e.preventDefault();
    if (isNegativeMode || isTestMode || isBlankMode || isMergeMode || isDuplicateMode || !activeCell) return;

    const pasteData = e.clipboardData?.getData('text/plain');
    if (!pasteData) return;

    const rows = pasteData.split('\n');
    const newCellData = { ...cellData };

    rows.forEach((row, rowIndex) => {
      const cells = row.split('\t');
      cells.forEach((cell, colIndex) => {
        const targetRow = activeCell.row + rowIndex;
        const targetCol = activeCell.col + colIndex;
        if (targetRow < 8 && targetCol < 12) {
          const key = `${targetRow}-${targetCol}`;
          const currentData = newCellData[key] || { isColored: false, isNegative: false, isTest: false, isBlank: false };
          newCellData[key] = {
            ...currentData,
            value: formatNumberInput(cell.trim())
          };
        }
      });
    });

    setCellData(newCellData);
    setActiveCell(null);
  }, [activeCell, cellData, isNegativeMode, isTestMode, isMergeMode]);

  const handleCellEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isNegativeMode || isTestMode || isBlankMode || isMergeMode || isDuplicateMode || !activeCell) return;
    
    const formattedValue = formatNumberInput(e.target.value);
    setEditValue(formattedValue);
    const newCellData = { ...cellData };
    const key = `${activeCell.row}-${activeCell.col}`;
    const currentData = newCellData[key] || { isColored: false, isNegative: false, isTest: false, isBlank: false };
    newCellData[key] = {
      ...currentData,
      value: formattedValue
    };
    setCellData(newCellData);
  };

  React.useEffect(() => {
    const handleKeyDownEvent = (e: Event) => handleKeyDown(e as unknown as KeyboardEvent);
    
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('keydown', handleKeyDownEvent);
    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('keydown', handleKeyDownEvent);
      if (clickTimeoutRef.current !== null) {
        window.clearTimeout(clickTimeoutRef.current);
      }
    };
  }, [handleCopy, handlePaste]);

  const isCellSelected = (rowIndex: number, colIndex: number, isBottom = false) => {
    return getSelectedCells(isBottom).has(`${rowIndex}-${colIndex}`);
  };

  const isCellColored = (rowIndex: number, colIndex: number) => {
    return cellData[`${rowIndex}-${colIndex}`]?.isColored || false;
  };

  const isCellNegative = (rowIndex: number, colIndex: number) => {
    return cellData[`${rowIndex}-${colIndex}`]?.isNegative || false;
  };

  const isCellTest = (rowIndex: number, colIndex: number) => {
    return cellData[`${rowIndex}-${colIndex}`]?.isTest || false;
  };

  const isCellBlank = (rowIndex: number, colIndex: number) => {
    return cellData[`${rowIndex}-${colIndex}`]?.isBlank || false;
  };;

  const isCellActive = (rowIndex: number, colIndex: number) => {
    return !isNegativeMode && !isTestMode && !isBlankMode && !isMergeMode && !isDuplicateMode && activeCell?.row === rowIndex && activeCell?.col === colIndex;
  };

  const getColumnLabel = (index: number) => {
    let label = '';
    while (index >= 0) {
      label = String.fromCharCode(65 + (index % 26)) + label;
      index = Math.floor(index / 26) - 1;
    }
    return label;
  };

  const toggleNegativeMode = () => {
    setIsNegativeMode(!isNegativeMode);
    setIsTestMode(false);
    setIsBlankMode(false);
    setIsMergeMode(false);
    setIsDuplicateMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    dragStartRef.current = null;
  };

  const toggleTestMode = () => {
    setIsTestMode(!isTestMode);
    setIsNegativeMode(false);
    setIsBlankMode(false);
    setIsMergeMode(false);
    setIsDuplicateMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    dragStartRef.current = null;
  };

  const toggleBlankMode = () => {
    setIsBlankMode(!isBlankMode);
    setIsNegativeMode(false);
    setIsTestMode(false);
    setIsMergeMode(false);
    setIsDuplicateMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    dragStartRef.current = null;
  };

  const toggleDuplicateMode = () => {
    setIsDuplicateMode(!isDuplicateMode);
    setIsNegativeMode(false);
    setIsTestMode(false);
    setIsBlankMode(false);
    setIsMergeMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    dragStartRef.current = null;
  };

  const toggleMergeMode = () => {
    setIsMergeMode(!isMergeMode);
    setIsNegativeMode(false);
    setIsTestMode(false);
    setIsBlankMode(false);
    setIsDuplicateMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    setBottomSelectionStart(null);
    setBottomSelectionEnd(null);
    dragStartRef.current = null;
  };

  const clearMergeLabels = () => {
    setMergeLabels({});
    setMergedTable([]);
    setNextGroupNumber(1);
    setCurrentGroupNumber(1);
    setLastCompletedGroupNumber(0);
    setCtrlPressedAtSelectionStart(false);
  };

  const clearDuplicateLabels = () => {
    setDuplicateLabels({});
    setNextDuplicateGroupNumber(1);
    setCurrentDuplicateGroupNumber(1);
    setLastCompletedDuplicateGroupNumber(0);
    setDuplicateCtrlPressedAtStart(false);
    setDuplicateCmdPressedAtStart(false);
  };

  const hasStandardCells = () => {
    return Object.values(cellData).some(cell => cell.isColored && cell.isNegative && !cell.isTest);
  };

  const isCellStandard = (rowIndex: number, colIndex: number) => {
    const cell = cellData[`${rowIndex}-${colIndex}`];
    return cell?.isColored && cell?.isNegative && !cell?.isTest;
  };

  const hasBlankCells = () => {
    return Object.values(cellData).some(cell => cell.isColored && cell.isBlank);
  };

  const formatNumber = (value: number): string => {
    if (!isFinite(value)) return '';
    return formatSmartDecimal(value);
  };

  const generateStandardCurveData = () => {
    const blankAvg = getBlankAverage();
    const replicateGroups = new Map<number, number[]>();
    const singleCellsMap = new Map<string, number>();
    let singleCellCounter = 0;

    Object.entries(cellData).forEach(([cellKey, cell]) => {
      if (cell.isColored && cell.isNegative && !cell.isTest && cell.value) {
        const numValue = parseFloat(cell.value);
        if (!isNaN(numValue)) {
          const blankCorrectedValue = numValue - blankAvg;
          const duplicateLabel = duplicateLabels[cellKey];

          if (duplicateLabel) {
            const groupNumber = duplicateLabel.groupNumber;
            if (!replicateGroups.has(groupNumber)) {
              replicateGroups.set(groupNumber, { original: [], corrected: [] });
            }
            replicateGroups.get(groupNumber)!.original.push(numValue);
            replicateGroups.get(groupNumber)!.corrected.push(blankCorrectedValue);
          } else {
            const uniqueId = `single_${singleCellCounter++}`;
            singleCellsMap.set(uniqueId, { original: numValue, corrected: blankCorrectedValue });
          }
        }
      }
    });

    if (replicateGroups.size === 0 && singleCellsMap.size === 0) {
      setStandardCurveData([]);
      return;
    }

    const curveData: StandardCurveRow[] = [];

    singleCellsMap.forEach((vals, uniqueId) => {
      curveData.push({
        rfu: vals.original,
        rfuCorrected: vals.corrected,
        concentration: concentrationInputs[uniqueId] || '',
        isReplicateGroup: false,
        uniqueId: uniqueId
      });
    });

    replicateGroups.forEach((vals, groupNumber) => {
      const originalAverage = vals.original.reduce((sum, val) => sum + val, 0) / vals.original.length;
      const correctedAverage = vals.corrected.reduce((sum, val) => sum + val, 0) / vals.corrected.length;
      curveData.push({
        rfu: originalAverage,
        rfuCorrected: correctedAverage,
        concentration: concentrationInputs[groupNumber] || '',
        isReplicateGroup: true,
        groupNumber: groupNumber,
        uniqueId: groupNumber
      });
    });

    curveData.sort((a, b) => b.rfuCorrected - a.rfuCorrected);

    setStandardCurveData(curveData);
  };

  React.useEffect(() => {
    generateStandardCurveData();
  }, [cellData, duplicateLabels, concentrationInputs]);

  React.useEffect(() => {
    computeConcentrationForSamples();
  }, [computeConcentrationForSamples, curveMethod, curveFitVersion]);

  const handleConcentrationChange = (uniqueId: number | string, value: string) => {
    const formattedValue = formatNumberInput(value);
    setConcentrationInputs(prev => ({
      ...prev,
      [uniqueId]: formattedValue
    }));
  };

  const parseClipboardData = (text: string): string[] => {
    const trimmedText = text.trim();
    if (!trimmedText) return [];

    if (trimmedText.includes('\n')) {
      return trimmedText.split('\n').map(line => line.trim()).filter(line => line !== '');
    }

    if (trimmedText.includes('\t')) {
      return trimmedText.split('\t').map(value => value.trim()).filter(value => value !== '');
    }

    return [trimmedText];
  };

  const handleConcentrationPaste = useCallback((e: ClipboardEvent) => {
    if (!focusedConcentrationInput) return;

    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const text = clipboardData.getData('text');
    if (!text) return;

    e.preventDefault();

    const values = parseClipboardData(text);
    if (values.length === 0) return;

    const startIndex = focusedConcentrationInput.index;
    const newConcentrationInputs: Record<number | string, string> = { ...concentrationInputs };
    let pastedCount = 0;

    for (let i = 0; i < values.length && startIndex + i < standardCurveData.length; i++) {
      const value = values[i];
      const formattedValue = formatNumberInput(value);

      if (formattedValue && formattedValue !== '') {
        const targetRow = standardCurveData[startIndex + i];
        newConcentrationInputs[targetRow.uniqueId] = formattedValue;
        pastedCount++;
      }
    }

    if (pastedCount > 0) {
      setConcentrationInputs(newConcentrationInputs);
    }
  }, [focusedConcentrationInput, concentrationInputs, standardCurveData]);

  React.useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (focusedConcentrationInput !== null) {
        handleConcentrationPaste(e);
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => {
      document.removeEventListener('paste', handlePaste);
    };
  }, [focusedConcentrationInput, handleConcentrationPaste]);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">ELISA / BCA Data Analysis</h1>
          <p className="mt-2 text-gray-600">Enter your assay data and analyze with standard curve fitting</p>
        </div>

        {/* Interactive Table */}
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table 
            className="border-collapse table-fixed"
            onMouseLeave={() => {
              setIsDragging(false);
              setSelectionStart(null);
              setSelectionEnd(null);
            }}
          >
            <thead>
              <tr>
                <th className="w-12 h-8 bg-gray-100 border border-gray-300"></th>
                {Array.from({ length: 12 }, (_, colIndex) => (
                  <th 
                    key={colIndex}
                    className="w-24 h-8 bg-gray-100 border border-gray-300 text-sm font-semibold text-gray-700"
                  >
                    {getColumnLabel(colIndex)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 8 }, (_, rowIndex) => (
                <tr key={rowIndex}>
                  <td className="w-12 bg-gray-100 border border-gray-300 text-sm font-semibold text-gray-700 text-center">
                    {rowIndex + 1}
                  </td>
                  {Array.from({ length: 12 }, (_, colIndex) => {
                    const cellKey = `${rowIndex}-${colIndex}`;
                    const duplicateLabel = duplicateLabels[cellKey];

                    return (
                      <td
                        key={colIndex}
                        className={`w-24 h-12 border border-gray-300 transition-colors relative p-1
                          ${isCellSelected(rowIndex, colIndex)
                            ? isNegativeMode
                              ? 'bg-yellow-200 border-yellow-400'
                              : isTestMode
                                ? 'bg-green-200 border-green-400'
                                : isBlankMode
                                  ? 'bg-blue-200 border-blue-400'
                                  : isDuplicateMode
                                    ? 'bg-purple-200 border-purple-400'
                                    : 'bg-gray-100 border-gray-400'
                            : isCellColored(rowIndex, colIndex)
                            ? isCellNegative(rowIndex, colIndex)
                              ? 'bg-yellow-100 border-yellow-300'
                              : isCellTest(rowIndex, colIndex)
                                ? 'bg-green-100 border-green-300'
                                : isCellBlank(rowIndex, colIndex)
                                  ? 'bg-blue-100 border-blue-300'
                                  : ''
                            : isCellActive(rowIndex, colIndex)
                            ? 'bg-yellow-50'
                            : isNegativeMode
                            ? 'hover:bg-yellow-50 cursor-pointer'
                            : isTestMode
                            ? 'hover:bg-green-50 cursor-pointer'
                            : isBlankMode
                            ? 'hover:bg-blue-50 cursor-pointer'
                            : isDuplicateMode
                            ? isCellStandard(rowIndex, colIndex)
                              ? 'hover:bg-purple-50 cursor-pointer'
                              : 'cursor-not-allowed opacity-50'
                            : 'hover:bg-yellow-50 cursor-cell'}`}
                        onMouseDown={(e) => handleMouseDown(rowIndex, colIndex, e)}
                        onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                        onMouseUp={() => handleMouseUp(rowIndex, colIndex)}
                        style={{ userSelect: 'none' }}
                      >
                        {isCellActive(rowIndex, colIndex) ? (
                          <input
                            ref={inputRef}
                            type="text"
                            value={editValue}
                            onChange={handleCellEdit}
                            className="w-full h-full bg-transparent outline-none"
                            onBlur={() => setActiveCell(null)}
                          />
                        ) : (
                          cellData[`${rowIndex}-${colIndex}`]?.value || ''
                        )}
                        {isCellSelected(rowIndex, colIndex) && selectionStart?.row === rowIndex && selectionStart?.col === colIndex && (
                          <div className="absolute -top-[1px] -left-[1px] w-[2px] h-[2px] bg-blue-600"></div>
                        )}
                        {duplicateLabel && (
                          <div
                            className="absolute top-0 left-0 w-4 h-4 rounded-br-md flex items-center justify-center text-xs font-bold text-white bg-purple-400"
                          >
                            {duplicateLabel.groupNumber}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            onClick={clearAll}
            className="px-4 py-4 rounded-md font-medium transition-colors bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800 flex items-center gap-2"
          >
            <Trash2 size={16} /> Clear All
          </button>
          <button
            onClick={clearColors}
            className="px-4 py-4 rounded-md font-medium transition-colors bg-red-500 text-white hover:bg-red-600 active:bg-red-700 flex items-center gap-2"
          >
            <Eraser size={16} /> Clear Colors
          </button>
          <button
            onClick={toggleNegativeMode}
            className={`px-4 py-4 rounded-md font-medium transition-colors
              ${isNegativeMode
                ? 'bg-yellow-200 text-yellow-800 hover:bg-yellow-300'
                : 'bg-yellow-500 text-white hover:bg-yellow-600 active:bg-yellow-700'}`}
          >
            Standard
          </button>
          <button
            onClick={toggleDuplicateMode}
            disabled={!hasStandardCells() && !isDuplicateMode}
            className={`px-4 py-4 rounded-md font-medium transition-colors
              ${isDuplicateMode
                ? 'bg-purple-200 text-purple-800 hover:bg-purple-300'
                : hasStandardCells()
                ? 'bg-purple-500 text-white hover:bg-purple-600 active:bg-purple-700'
                : 'bg-purple-300 text-purple-100 cursor-not-allowed opacity-50'}`}
          >
            Standard Replicate
          </button>
          <button
            onClick={toggleBlankMode}
            className={`px-4 py-4 rounded-md font-medium transition-colors
              ${isBlankMode
                ? 'bg-blue-200 text-blue-800 hover:bg-blue-300'
                : 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700'}`}
          >
            Blank
          </button>
          <button
            onClick={toggleTestMode}
            className={`px-4 py-4 rounded-md font-medium transition-colors
              ${isTestMode
                ? 'bg-green-200 text-green-800 hover:bg-green-300'
                : 'bg-green-500 text-white hover:bg-green-600 active:bg-green-700'}`}
          >
            Sample
          </button>
          {Object.keys(duplicateLabels).length > 0 && (
            <button
              onClick={clearDuplicateLabels}
              className="px-4 py-4 rounded-md font-medium transition-colors bg-gray-500 text-white hover:bg-gray-600 active:bg-gray-700"
            >
              Clear Replicate Labels
            </button>
          )}
        </div>

        {/* Standard Curve Table and Graph */}
        {standardCurveData.length > 0 && (
          <div className="flex gap-6 items-start">
          <div className="bg-white rounded-lg shadow-md overflow-x-auto w-fit">
            <div className="p-3 bg-yellow-50 border-b border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-800">Standard Curve</h3>
              <p className="text-sm text-yellow-600">Values sorted from highest to lowest</p>
              {hasBlankCells() && (
                <p className="text-sm text-blue-600 mt-1">
                  <span className="font-semibold">Blank Average:</span> {formatSmartDecimal(getBlankAverage())} (will subtract from all)
                </p>
              )}
            </div>
            <table className="border-collapse">
              <thead>
                <tr>
                  <th className="w-32 h-10 bg-gray-100 border border-gray-300 text-sm font-semibold text-gray-700 px-3">
                    RFU
                  </th>
                  <th className="w-32 h-10 bg-gray-100 border border-gray-300 text-sm font-semibold text-gray-700 px-3">
                    Concentration
                  </th>
                </tr>
              </thead>
              <tbody>
                {standardCurveData.map((row, index) => {
                  return (
                    <tr key={index}>
                      <td className="w-32 h-10 border border-gray-300 px-3 text-center bg-yellow-50 relative">
                        {formatNumber(row.rfu)}
                        {row.isReplicateGroup && row.groupNumber && (
                          <div
                            className="absolute top-0 left-0 w-4 h-4 rounded-br-md flex items-center justify-center text-xs font-bold text-white bg-purple-800"
                          >
                            {row.groupNumber}
                          </div>
                        )}
                      </td>
                      <td className="w-32 h-10 border border-gray-300 px-1 text-center">
                        <input
                          type="text"
                          value={concentrationInputs[row.uniqueId] || ''}
                          onChange={(e) => handleConcentrationChange(row.uniqueId, e.target.value)}
                          onFocus={() => setFocusedConcentrationInput({ index, uniqueId: row.uniqueId })}
                          onBlur={() => setFocusedConcentrationInput(null)}
                          className="w-full h-full px-2 text-center outline-none focus:ring-2 focus:ring-yellow-400 rounded"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="p-3 bg-yellow-50 border-t border-yellow-200 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-yellow-800 mb-2">
                  Concentration Axis Scale:
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="axis-scale"
                      value="linear"
                      checked={concentrationAxisScale === 'linear'}
                      onChange={(e) => setConcentrationAxisScale(e.target.value as 'linear' | 'log2' | 'log10')}
                      className="w-4 h-4 text-yellow-600 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">Linear Axis</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="axis-scale"
                      value="log2"
                      checked={concentrationAxisScale === 'log2'}
                      onChange={(e) => setConcentrationAxisScale(e.target.value as 'linear' | 'log2' | 'log10')}
                      className="w-4 h-4 text-yellow-600 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">Log2 Axis</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="axis-scale"
                      value="log10"
                      checked={concentrationAxisScale === 'log10'}
                      onChange={(e) => setConcentrationAxisScale(e.target.value as 'linear' | 'log2' | 'log10')}
                      className="w-4 h-4 text-yellow-600 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">Log10 Axis</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSampleDataOnGraph}
                    onChange={(e) => setShowSampleDataOnGraph(e.target.checked)}
                    className="w-4 h-4 text-yellow-600 focus:ring-yellow-500 rounded"
                  />
                  <span className="text-sm font-semibold text-yellow-800">Show sample data on graph</span>
                </label>
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showLLOQULOQ}
                    onChange={(e) => setShowLLOQULOQ(e.target.checked)}
                    className="w-4 h-4 text-yellow-600 focus:ring-yellow-500 rounded"
                  />
                  <span className="text-sm font-semibold text-yellow-800">Show LLOQ and ULOQ lines</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-semibold text-yellow-800 mb-2">
                  X-Axis Label:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={xAxisLabel}
                    onChange={(e) => setXAxisLabel(e.target.value)}
                    placeholder="Enter X-axis label"
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <select
                    value={xAxisUnit}
                    onChange={(e) => setXAxisUnit(e.target.value)}
                    className="w-28 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  >
                    <option value="">Select unit</option>
                    <optgroup label="Molar Units">
                      <option value="(M)">(M)</option>
                      <option value="(mM)">(mM)</option>
                      <option value="(μM)">(μM)</option>
                      <option value="(nM)">(nM)</option>
                      <option value="(pM)">(pM)</option>
                    </optgroup>
                    <optgroup label="Mass Units">
                      <option value="(kg)">(kg)</option>
                      <option value="(g)">(g)</option>
                      <option value="(mg)">(mg)</option>
                      <option value="(μg)">(μg)</option>
                      <option value="(ng)">(ng)</option>
                    </optgroup>
                    <optgroup label="Volume Units">
                      <option value="(L)">(L)</option>
                      <option value="(mL)">(mL)</option>
                      <option value="(μL)">(μL)</option>
                    </optgroup>
                    <optgroup label="Concentration">
                      <option value="(%)">(%)</option>
                      <option value="(ppm)">(ppm)</option>
                      <option value="(ppb)">(ppb)</option>
                      <option value="(g/mL)">(g/mL)</option>
                      <option value="(mg/mL)">(mg/mL)</option>
                      <option value="(μg/mL)">(μg/mL)</option>
                      <option value="(ng/mL)">(ng/mL)</option>
                      <option value="(pg/mL)">(pg/mL)</option>
                    </optgroup>
                    <optgroup label="Time Units">
                      <option value="(s)">(s)</option>
                      <option value="(min)">(min)</option>
                      <option value="(h)">(h)</option>
                      <option value="(days)">(days)</option>
                      <option value="(weeks)">(weeks)</option>
                    </optgroup>
                    <optgroup label="Temperature">
                      <option value="(°C)">(°C)</option>
                      <option value="(°F)">(°F)</option>
                      <option value="(K)">(K)</option>
                    </optgroup>
                    <optgroup label="Other">
                      <option value="(units/mL)">(units/mL)</option>
                      <option value="(cells/mL)">(cells/mL)</option>
                      <option value="(pH)">(pH)</option>
                    </optgroup>
                  </select>
                </div>
                <span className="mt-1 text-xs text-gray-500 block">Default: Concentration</span>
              </div>
              <div>
                <label className="block text-sm font-semibold text-yellow-800 mb-2">
                  Y-Axis Label:
                </label>
                <input
                  type="text"
                  value={yAxisLabel}
                  onChange={(e) => setYAxisLabel(e.target.value)}
                  placeholder="Enter Y-axis label"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                <span className="mt-1 text-xs text-gray-500 block">Default: Signal</span>
              </div>
            </div>
          </div>
          <div className="flex-1 min-w-[500px]">
            <div className="mb-3">
              <label htmlFor="curve-method" className="block text-sm font-semibold text-gray-700 mb-2">
                Curve Fitting Method
              </label>
              <select
                id="curve-method"
                value={curveMethod}
                onChange={(e) => setCurveMethod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="linear">Linear (1st order)</option>
                <option value="quadratic">Quadratic (2nd order)</option>
                <option value="cubic">Cubic (3rd order)</option>
                <option value="logitlog">Logit-log (classic ELISA)</option>
                <option value="log3p">Logistic 3-parameter</option>
                <option value="log4p">Logistic 4-parameter (4PL)</option>
                <option value="log5p">Logistic 5-parameter (5PL)</option>
                <option value="hill3p">Hill 3-parameter</option>
                <option value="exp3p">Exponential 3-parameter</option>
                <option value="spline">Cubic spline (natural)</option>
              </select>
            </div>
            <StandardCurveGraph
              data={standardCurveData}
              selectedMethod={curveMethod}
              axisScale={concentrationAxisScale}
              xAxisLabel={xAxisLabel && xAxisUnit ? `${xAxisLabel} ${xAxisUnit}` : xAxisLabel}
              yAxisLabel={yAxisLabel}
              onFitUpdate={handleFitUpdate}
              showSampleData={showSampleDataOnGraph}
              sampleData={computedConcentrations}
              cellData={cellData}
              blankAverage={getBlankAverage()}
              showLLOQULOQ={showLLOQULOQ}
            />
          </div>
          </div>
        )}

        {/* Static Table */}
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table
            className="border-collapse table-fixed"
            onMouseLeave={() => {
              setIsBottomDragging(false);
            }}
          >
            <thead>
              <tr>
                <th className="w-12 h-8 bg-gray-100 border border-gray-300"></th>
                {Array.from({ length: 12 }, (_, colIndex) => (
                  <th 
                    key={colIndex}
                    className="w-24 h-8 bg-gray-100 border border-gray-300 text-sm font-semibold text-gray-700"
                  >
                    {getColumnLabel(colIndex)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 8 }, (_, rowIndex) => (
                <tr key={rowIndex}>
                  <td className="w-12 bg-gray-100 border border-gray-300 text-sm font-semibold text-gray-700 text-center">
                    {rowIndex + 1}
                  </td>
                  {Array.from({ length: 12 }, (_, colIndex) => {
                    const cellKey = `${rowIndex}-${colIndex}`;
                    const mergeLabel = mergeLabels[cellKey];
                    const computedConcentration = computedConcentrations[cellKey];
                    const hasComputedValue = computedConcentration?.value !== null && computedConcentration?.value !== undefined;
                    const isExtrapolated = computedConcentration?.isExtrapolated || false;

                    return (
                      <td
                        key={colIndex}
                        className={`w-24 h-12 border border-gray-300 p-1 text-center transition-colors relative
                          ${isCellSelected(rowIndex, colIndex, true)
                            ? 'bg-gray-100 border-gray-400'
                            : hasComputedValue
                            ? 'bg-green-200 border-green-400'
                            : isCellColored(rowIndex, colIndex)
                            ? isCellNegative(rowIndex, colIndex)
                              ? 'bg-yellow-100 border-yellow-300'
                              : isCellTest(rowIndex, colIndex)
                                ? 'bg-green-100 border-green-300'
                                : isCellBlank(rowIndex, colIndex)
                                  ? 'bg-blue-100 border-blue-300'
                                  : 'bg-blue-100 border-blue-300'
                            : ''}
                          ${isMergeMode ? 'cursor-pointer hover:bg-gray-100' : 'cursor-cell'}
                          ${isExtrapolated ? 'text-red-600 font-semibold' : ''}`}
                        onMouseDown={(e) => handleBottomMouseDown(rowIndex, colIndex, e)}
                        onMouseEnter={() => handleBottomMouseEnter(rowIndex, colIndex)}
                        onMouseUp={handleBottomMouseUp}
                        style={{ userSelect: 'none' }}
                      >
                        {hasComputedValue ? formatSmartDecimal(computedConcentration.value!) : computedConcentration ? 'N/A' : ''}
                        {mergeLabel && (
                          <div
                            className={`absolute top-0 left-0 w-4 h-4 rounded-br-md flex items-center justify-center text-xs font-bold text-white
                              ${mergeLabel.isDarkPurple ? 'bg-purple-800' : 'bg-purple-400'}`}
                          >
                            {mergeLabel.groupNumber}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Merge Data Button */}
        <div className="flex justify-center gap-2">
          <button
            onClick={toggleMergeMode}
            className={`px-6 py-3 rounded-md font-medium transition-colors flex items-center gap-2
              ${isMergeMode
                ? 'bg-purple-200 text-purple-800 hover:bg-purple-300'
                : 'bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800'}`}
          >
            <Merge size={18} />
            {isMergeMode ? 'Exit Merge Mode' : 'Merge Data'}
          </button>
          {Object.keys(mergeLabels).length > 0 && (
            <button
              onClick={clearMergeLabels}
              className="px-4 py-3 rounded-md font-medium transition-colors bg-gray-500 text-white hover:bg-gray-600 active:bg-gray-700"
            >
              Clear Labels
            </button>
          )}
        </div>

        {/* Merged Table - Horizontal merging only */}
        {mergedTable.length > 0 && (
          <div className="bg-white rounded-lg shadow-md overflow-x-auto">
            <div className="p-4 bg-purple-50 border-b border-purple-200 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-purple-800">Merged Data Table</h3>
                <p className="text-sm text-purple-600">
                  Groups are merged horizontally from left to right
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={copyMergedTable}
                  className="px-3 py-2 rounded-md font-medium transition-colors bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 flex items-center gap-2 text-sm"
                >
                  <Copy size={14} /> {copyButtonStates.copy ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={copyMergedTableTransposed}
                  className="px-3 py-2 rounded-md font-medium transition-colors bg-green-500 text-white hover:bg-green-600 active:bg-green-700 flex items-center gap-2 text-sm"
                >
                  <RotateCcw size={14} /> {copyButtonStates.transpose ? 'Copied' : 'Copy Transpose'}
                </button>
              </div>
            </div>
            <table className="border-collapse table-fixed">
              <tbody>
                {mergedTable.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, colIndex) => (
                      <td
                        key={colIndex}
                        className={`w-24 h-12 border border-gray-300 p-1 text-center relative
                          ${cell.originalRow >= 0 && cell.originalCol >= 0 && isCellColored(cell.originalRow, cell.originalCol)
                            ? isCellNegative(cell.originalRow, cell.originalCol)
                              ? 'bg-yellow-100 border-yellow-300'
                              : isCellTest(cell.originalRow, cell.originalCol)
                                ? 'bg-green-100 border-green-300'
                                : isCellBlank(cell.originalRow, cell.originalCol)
                                  ? 'bg-blue-100 border-blue-300'
                                  : 'bg-blue-100 border-blue-300'
                            : ''}
                          ${cell.isExtrapolated ? 'text-red-600 font-semibold' : ''}`}
                      >
                        {cell.value}
                        {cell.groupNumber > 0 && (
                          <div
                            className={`absolute top-0 left-0 w-4 h-4 rounded-br-md flex items-center justify-center text-xs font-bold text-white
                              ${cell.isDarkPurple ? 'bg-purple-800' : 'bg-purple-400'}`}
                          >
                            {cell.groupNumber}
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;