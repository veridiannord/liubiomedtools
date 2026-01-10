import React, { useState, useRef, useCallback, KeyboardEvent } from 'react';
import { Eraser, Merge, Trash2, Copy, RotateCcw } from 'lucide-react';
import ViabilityCurve from './components/ViabilityCurve';

interface CellData {
  value: string;
  group1?: {
    isColored: boolean;
    isNegative: boolean;
    isTest: boolean;
  };
  group2?: {
    isColored: boolean;
    isNegative: boolean;
    isTest: boolean;
  };
  group3?: {
    isColored: boolean;
    isNegative: boolean;
    isTest: boolean;
  };
}

interface GroupMergeConfig {
  mergeLabels: Record<string, MergeLabel>;
  nextGroupNumber: number;
  currentGroupNumber: number;
  lastCompletedGroupNumber: number;
}

interface MergeLabel {
  isDarkPurple: boolean;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  groupNumber: number;
}

interface MergedTableCell {
  value: string;
  isDarkPurple: boolean;
  groupNumber: number;
  originalRow: number;
  originalCol: number;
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
  const [isBlankMode, setIsBlankMode] = useState(false);
  const [isNegativeMode, setIsNegativeMode] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);
  const [isMergeMode, setIsMergeMode] = useState(false);
  const [activeGroup, setActiveGroup] = useState<1 | 2 | 3>(1);
  const [group1Config, setGroup1Config] = useState<GroupMergeConfig>({
    mergeLabels: {},
    nextGroupNumber: 1,
    currentGroupNumber: 1,
    lastCompletedGroupNumber: 0
  });
  const [group2Config, setGroup2Config] = useState<GroupMergeConfig>({
    mergeLabels: {},
    nextGroupNumber: 1,
    currentGroupNumber: 1,
    lastCompletedGroupNumber: 0
  });
  const [group3Config, setGroup3Config] = useState<GroupMergeConfig>({
    mergeLabels: {},
    nextGroupNumber: 1,
    currentGroupNumber: 1,
    lastCompletedGroupNumber: 0
  });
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
  const [averageCopyButtonStates, setAverageCopyButtonStates] = useState<{
    copy: boolean;
    transpose: boolean;
  }>({ copy: false, transpose: false });
  const [independentVariables, setIndependentVariables] = useState<string[]>([]);
  const [independentVarCopyButtonStates, setIndependentVarCopyButtonStates] = useState<{
    copy: boolean;
    transpose: boolean;
  }>({ copy: false, transpose: false });
  const [xAxisLabel, setXAxisLabel] = useState('');
  const [xAxisUnit, setXAxisUnit] = useState('');
  const [yAxisLabel, setYAxisLabel] = useState('');
  const [curveFittingMethod, setCurveFittingMethod] = useState<'3pl' | '2pl' | '4pl' | '5pl' | 'linear' | 'polynomial' | '3pl-linear' | '4pl-linear'>('4pl');
  const [axisScale, setAxisScale] = useState<'linear' | 'log2' | 'log10'>('linear');
  const [showEC50Label, setShowEC50Label] = useState(true);
  const [showStandardDeviation, setShowStandardDeviation] = useState(false);
  const [curveMode, setCurveMode] = useState<'IC' | 'EC'>('IC');
  const [graphTheme, setGraphTheme] = useState<'default' | 'black'>('default');
  const inputRef = useRef<HTMLInputElement>(null);
  const clickTimeoutRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ row: number; col: number } | null>(null);

  // Helper function to get current group config
  const getCurrentGroupConfig = (): GroupMergeConfig => {
    if (activeGroup === 1) return group1Config;
    if (activeGroup === 2) return group2Config;
    return group3Config;
  };

  // Helper function to update current group config
  const updateCurrentGroupConfig = (config: Partial<GroupMergeConfig>) => {
    if (activeGroup === 1) {
      setGroup1Config(prev => ({ ...prev, ...config }));
    } else if (activeGroup === 2) {
      setGroup2Config(prev => ({ ...prev, ...config }));
    } else {
      setGroup3Config(prev => ({ ...prev, ...config }));
    }
  };

  // Sync current group config to working state when activeGroup changes
  React.useEffect(() => {
    const config = getCurrentGroupConfig();
    setMergeLabels(config.mergeLabels);
    setNextGroupNumber(config.nextGroupNumber);
    setCurrentGroupNumber(config.currentGroupNumber);
    setLastCompletedGroupNumber(config.lastCompletedGroupNumber);
  }, [activeGroup]);

  // Save working state back to current group config when it changes
  React.useEffect(() => {
    const saveConfig = () => {
      updateCurrentGroupConfig({
        mergeLabels,
        nextGroupNumber,
        currentGroupNumber,
        lastCompletedGroupNumber
      });
    };

    // Only save if we're not in the middle of a group switch
    const timeoutId = setTimeout(saveConfig, 0);
    return () => clearTimeout(timeoutId);
  }, [mergeLabels, nextGroupNumber, currentGroupNumber, lastCompletedGroupNumber]);

  // Helper function to convert comma decimals to dot decimals
  const formatNumberInput = (input: string): string => {
    return input.replace(/,/g, '.');
  };

  const clearColors = () => {
    const newCellData = { ...cellData };
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';

    Object.keys(newCellData).forEach(key => {
      if (newCellData[key][groupKey]) {
        newCellData[key] = {
          ...newCellData[key],
          [groupKey]: undefined
        };
      }
    });
    setCellData(newCellData);
  };

  const clearAll = () => {
    setCellData({});
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    setEditValue('');
    dragStartRef.current = null;
    setGroup1Config({
      mergeLabels: {},
      nextGroupNumber: 1,
      currentGroupNumber: 1,
      lastCompletedGroupNumber: 0
    });
    setGroup2Config({
      mergeLabels: {},
      nextGroupNumber: 1,
      currentGroupNumber: 1,
      lastCompletedGroupNumber: 0
    });
    setGroup3Config({
      mergeLabels: {},
      nextGroupNumber: 1,
      currentGroupNumber: 1,
      lastCompletedGroupNumber: 0
    });
    setMergeLabels({});
    setNextGroupNumber(1);
    setCurrentGroupNumber(1);
    setLastCompletedGroupNumber(0);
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
  const getGroupCells = (groupNumber: number): Array<{ row: number; col: number; label: MergeLabel; value: string }> => {
    const groupCells: Array<{ row: number; col: number; label: MergeLabel; value: string }> = [];
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';

    Object.entries(mergeLabels).forEach(([cellKey, label]) => {
      if (label.groupNumber === groupNumber) {
        const [row, col] = cellKey.split('-').map(Number);
        const cell = cellData[cellKey];
        const groupData = cell?.[groupKey];
        const normalizedValue = groupData?.isColored &&
          ((groupData?.isTest && cell?.value) || (groupData?.isNegative && cell?.value))
            ? calculateNormalizedValue(cell.value, groupData.isNegative)
            : '';

        groupCells.push({
          row,
          col,
          label,
          value: normalizedValue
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
              originalCol: cell.col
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
        originalCol: cell.col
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

  // Calculate column averages from merged table
  const calculateColumnAverages = (): string[] => {
    if (mergedTable.length === 0) return [];

    const maxCols = Math.max(...mergedTable.map(row => row.length));
    const averages: string[] = [];

    for (let col = 0; col < maxCols; col++) {
      let sum = 0;
      let count = 0;

      for (let row = 0; row < mergedTable.length; row++) {
        const cellValue = mergedTable[row][col]?.value || '';
        const num = parseFloat(cellValue);
        if (!isNaN(num) && cellValue !== '') {
          sum += num;
          count++;
        }
      }

      averages.push(count > 0 ? (sum / count).toFixed(2) : '');
    }

    return averages;
  };

  // Calculate column standard deviations from merged table
  const calculateColumnStandardDeviations = (): string[] => {
    if (mergedTable.length === 0) return [];

    const maxCols = Math.max(...mergedTable.map(row => row.length));
    const standardDeviations: string[] = [];

    for (let col = 0; col < maxCols; col++) {
      const values: number[] = [];

      for (let row = 0; row < mergedTable.length; row++) {
        const cellValue = mergedTable[row][col]?.value || '';
        const num = parseFloat(cellValue);
        if (!isNaN(num) && cellValue !== '') {
          values.push(num);
        }
      }

      if (values.length < 2) {
        standardDeviations.push('');
        continue;
      }

      const mean = values.reduce((acc, val) => acc + val, 0) / values.length;
      const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
      const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / (values.length - 1);
      const stdDev = Math.sqrt(variance);

      standardDeviations.push(stdDev.toFixed(2));
    }

    return standardDeviations;
  };

  // Copy average table to clipboard
  const copyAverageTable = () => {
    const averages = calculateColumnAverages();
    if (averages.length === 0) return;

    const copyText = averages.join('\t');

    navigator.clipboard.writeText(copyText).then(() => {
      setAverageCopyButtonStates(prev => ({ ...prev, copy: true }));
      setTimeout(() => {
        setAverageCopyButtonStates(prev => ({ ...prev, copy: false }));
      }, 1000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  // Copy average table transposed to clipboard
  const copyAverageTableTransposed = () => {
    const averages = calculateColumnAverages();
    if (averages.length === 0) return;

    const copyText = averages.join('\n');

    navigator.clipboard.writeText(copyText).then(() => {
      setAverageCopyButtonStates(prev => ({ ...prev, transpose: true }));
      setTimeout(() => {
        setAverageCopyButtonStates(prev => ({ ...prev, transpose: false }));
      }, 1000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  // Handle independent variable input change
  const handleIndependentVarChange = (colIndex: number, value: string) => {
    const formattedValue = formatNumberInput(value);
    const newIndependentVariables = [...independentVariables];
    newIndependentVariables[colIndex] = formattedValue;
    setIndependentVariables(newIndependentVariables);
  };

  // Copy independent variables to clipboard
  const copyIndependentVariables = () => {
    if (independentVariables.length === 0) return;

    const copyText = independentVariables.join('\t');

    navigator.clipboard.writeText(copyText).then(() => {
      setIndependentVarCopyButtonStates(prev => ({ ...prev, copy: true }));
      setTimeout(() => {
        setIndependentVarCopyButtonStates(prev => ({ ...prev, copy: false }));
      }, 1000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  // Copy independent variables transposed to clipboard
  const copyIndependentVariablesTransposed = () => {
    if (independentVariables.length === 0) return;

    const copyText = independentVariables.join('\n');

    navigator.clipboard.writeText(copyText).then(() => {
      setIndependentVarCopyButtonStates(prev => ({ ...prev, transpose: true }));
      setTimeout(() => {
        setIndependentVarCopyButtonStates(prev => ({ ...prev, transpose: false }));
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

  // Update independent variables array when merged table columns change
  React.useEffect(() => {
    if (mergedTable.length > 0) {
      const maxCols = Math.max(...mergedTable.map(row => row.length));
      setIndependentVariables(prev => {
        const newArray = new Array(maxCols).fill('');
        for (let i = 0; i < Math.min(prev.length, maxCols); i++) {
          newArray[i] = prev[i] || '';
        }
        return newArray;
      });
    } else {
      setIndependentVariables([]);
    }
  }, [mergedTable.length, mergedTable.length > 0 ? Math.max(...mergedTable.map(row => row.length)) : 0]);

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

  const calculateBlankAverage = () => {
    let sum = 0;
    let count = 0;
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';

    Object.entries(cellData).forEach(([_, data]) => {
      const groupData = data[groupKey];
      if (groupData?.isColored && !groupData.isNegative && !groupData.isTest && data.value) {
        const num = parseFloat(data.value);
        if (!isNaN(num)) {
          sum += num;
          count++;
        }
      }
    });

    return count > 0 ? sum / count : 0;
  };

  const calculateNegativeAverage = () => {
    let sum = 0;
    let count = 0;
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';

    Object.entries(cellData).forEach(([_, data]) => {
      const groupData = data[groupKey];
      if (groupData?.isColored && groupData.isNegative && !groupData.isTest && data.value) {
        const num = parseFloat(data.value);
        if (!isNaN(num)) {
          sum += num;
          count++;
        }
      }
    });

    return count > 0 ? sum / count : 0;
  };

  const calculateTestAverage = () => {
    let sum = 0;
    let count = 0;
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';

    Object.entries(cellData).forEach(([_, data]) => {
      const groupData = data[groupKey];
      if (groupData?.isColored && !groupData.isNegative && groupData.isTest && data.value) {
        const num = parseFloat(data.value);
        if (!isNaN(num)) {
          sum += num;
          count++;
        }
      }
    });

    return count > 0 ? sum / count : 0;
  };

  const calculateNormalizedValue = (value: string, isNegativeControl: boolean = false) => {
    const testValue = parseFloat(value);
    const blankAvg = calculateBlankAverage();
    const negativeAvg = calculateNegativeAverage();
    
    if (isNaN(testValue) || blankAvg === negativeAvg) {
      return '';
    }

    const normalized = ((testValue - blankAvg) / (negativeAvg - blankAvg)) * 100;
    return isFinite(normalized) ? normalized.toFixed(2) : '';
  };

  const handleMouseDown = (rowIndex: number, colIndex: number, e: React.MouseEvent) => {
    if (e.button !== 0) return;
    
    if (isBlankMode || isNegativeMode || isTestMode) {
      setSelectionStart({ row: rowIndex, col: colIndex });
      setSelectionEnd({ row: rowIndex, col: colIndex });
      setIsDragging(true);
      
      if (clickTimeoutRef.current !== null) {
        window.clearTimeout(clickTimeoutRef.current);
        clickTimeoutRef.current = null;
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
      if (isBlankMode || isNegativeMode || isTestMode) {
        setSelectionEnd({ row: rowIndex, col: colIndex });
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
    if (isBlankMode || isNegativeMode || isTestMode) {
      const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';

      if (isDragging) {
        const selectedCells = getSelectedCells();
        const newCellData = { ...cellData };

        selectedCells.forEach(cell => {
          const currentData = newCellData[cell] || { value: '' };
          const currentGroupData = currentData[groupKey];
          const isCurrentlyColored = currentGroupData?.isColored || false;

          newCellData[cell] = {
            ...currentData,
            [groupKey]: {
              isColored: !isCurrentlyColored,
              isNegative: isNegativeMode,
              isTest: isTestMode
            }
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
            const currentData = prev[cellKey] || { value: '' };
            const currentGroupData = currentData[groupKey];
            const isCurrentlyColored = currentGroupData?.isColored || false;

            return {
              ...prev,
              [cellKey]: {
                ...currentData,
                [groupKey]: {
                  isColored: !isCurrentlyColored,
                  isNegative: isNegativeMode,
                  isTest: isTestMode
                }
              }
            };
          });
        }, 50);
      }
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
    if (!isBlankMode && !isNegativeMode && !isTestMode && e.key === 'Backspace' && !activeCell && (selectionStart || selectionEnd)) {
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
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';

    // Always prioritize bottom table selection for copying
    if (bottomSelectionStart && bottomSelectionEnd) {
      const startRow = Math.min(bottomSelectionStart.row, bottomSelectionEnd.row);
      const endRow = Math.max(bottomSelectionStart.row, bottomSelectionEnd.row);
      const startCol = Math.min(bottomSelectionStart.col, bottomSelectionEnd.col);
      const endCol = Math.max(bottomSelectionStart.col, bottomSelectionEnd.col);

      let copyText = '';
      for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
          const cell = cellData[`${row}-${col}`];
          const groupData = cell?.[groupKey];
          const normalizedValue = groupData?.isColored &&
            ((groupData?.isTest && cell?.value) || (groupData?.isNegative && cell?.value))
              ? calculateNormalizedValue(cell.value, groupData.isNegative)
              : '';
          copyText += normalizedValue;
          if (col < endCol) copyText += '\t';
        }
        if (row < endRow) copyText += '\n';
      }
      navigator.clipboard.writeText(copyText);
    } else if (!isBlankMode && !isNegativeMode && !isTestMode && selectionStart && selectionEnd) {
      // Allow copying from top table when not in color modes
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
  }, [bottomSelectionStart, bottomSelectionEnd, selectionStart, selectionEnd, cellData, isBlankMode, isNegativeMode, isTestMode, activeGroup]);

  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    e.preventDefault();
    if (isBlankMode || isNegativeMode || isTestMode || !activeCell) return;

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
          const currentData = newCellData[key] || { isColored: false, isNegative: false, isTest: false };
          newCellData[key] = {
            ...currentData,
            value: formatNumberInput(cell.trim())
          };
        }
      });
    });

    setCellData(newCellData);
    setActiveCell(null);
  }, [activeCell, cellData, isBlankMode, isNegativeMode, isTestMode]);

  const handleCellEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isBlankMode || isNegativeMode || isTestMode || !activeCell) return;

    const formattedValue = formatNumberInput(e.target.value);
    setEditValue(formattedValue);
    const newCellData = { ...cellData };
    const key = `${activeCell.row}-${activeCell.col}`;
    const currentData = newCellData[key] || { isColored: false, isNegative: false, isTest: false };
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
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';
    return cellData[`${rowIndex}-${colIndex}`]?.[groupKey]?.isColored || false;
  };

  const isCellNegative = (rowIndex: number, colIndex: number) => {
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';
    return cellData[`${rowIndex}-${colIndex}`]?.[groupKey]?.isNegative || false;
  };

  const isCellTest = (rowIndex: number, colIndex: number) => {
    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';
    return cellData[`${rowIndex}-${colIndex}`]?.[groupKey]?.isTest || false;
  };

  const isCellActive = (rowIndex: number, colIndex: number) => {
    return !isBlankMode && !isNegativeMode && !isTestMode && activeCell?.row === rowIndex && activeCell?.col === colIndex;
  };

  const getColumnLabel = (index: number) => {
    let label = '';
    while (index >= 0) {
      label = String.fromCharCode(65 + (index % 26)) + label;
      index = Math.floor(index / 26) - 1;
    }
    return label;
  };

  const toggleBlankMode = () => {
    setIsBlankMode(!isBlankMode);
    setIsNegativeMode(false);
    setIsTestMode(false);
    setIsMergeMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    dragStartRef.current = null;
  };

  const toggleNegativeMode = () => {
    setIsNegativeMode(!isNegativeMode);
    setIsBlankMode(false);
    setIsTestMode(false);
    setIsMergeMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    dragStartRef.current = null;
  };

  const toggleTestMode = () => {
    setIsTestMode(!isTestMode);
    setIsBlankMode(false);
    setIsNegativeMode(false);
    setIsMergeMode(false);
    setActiveCell(null);
    setSelectionStart(null);
    setSelectionEnd(null);
    dragStartRef.current = null;
  };

  const toggleMergeMode = () => {
    setIsMergeMode(!isMergeMode);
    setBottomSelectionStart(null);
    setBottomSelectionEnd(null);
  };

  const clearMergeLabels = () => {
    setMergeLabels({});
    setMergedTable([]);
    setNextGroupNumber(1);
    setCurrentGroupNumber(1);
    setLastCompletedGroupNumber(0);
    setCtrlPressedAtSelectionStart(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Automatic Cell Viability(%) Calculator</h1>
          <p className="mt-2 text-gray-600">Enter your data and select cells to calculate viability percentages</p>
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
                  {Array.from({ length: 12 }, (_, colIndex) => (
                    <td
                      key={colIndex}
                      className={`w-24 h-12 border border-gray-300 transition-colors relative p-1
                        ${isCellSelected(rowIndex, colIndex)
                          ? isBlankMode
                            ? 'bg-blue-200 border-blue-400'
                            : isNegativeMode
                              ? 'bg-yellow-200 border-yellow-400'
                              : isTestMode
                                ? 'bg-green-200 border-green-400'
                                : 'bg-gray-100 border-gray-300'
                          : isCellColored(rowIndex, colIndex)
                          ? isCellNegative(rowIndex, colIndex)
                            ? 'bg-yellow-100 border-yellow-300'
                            : isCellTest(rowIndex, colIndex)
                              ? 'bg-green-100 border-green-300'
                              : 'bg-blue-100 border-blue-300'
                          : isCellActive(rowIndex, colIndex)
                          ? 'bg-yellow-50'
                          : isBlankMode
                          ? 'hover:bg-blue-50 cursor-pointer'
                          : isNegativeMode
                          ? 'hover:bg-yellow-50 cursor-pointer'
                          : isTestMode
                          ? 'hover:bg-green-50 cursor-pointer'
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
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Selection Info and Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveGroup(1)}
                className={`px-4 py-2 rounded-md font-medium transition-colors
                  ${activeGroup === 1
                    ? 'bg-blue-600 text-white border-2 border-blue-800 shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 border-2 border-gray-300'}`}
              >
                Group 1
              </button>
              <button
                onClick={() => setActiveGroup(2)}
                className={`px-4 py-2 rounded-md font-medium transition-colors
                  ${activeGroup === 2
                    ? 'bg-blue-600 text-white border-2 border-blue-800 shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 border-2 border-gray-300'}`}
              >
                Group 2
              </button>
              <button
                onClick={() => setActiveGroup(3)}
                className={`px-4 py-2 rounded-md font-medium transition-colors
                  ${activeGroup === 3
                    ? 'bg-blue-600 text-white border-2 border-blue-800 shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 border-2 border-gray-300'}`}
              >
                Group 3
              </button>
            </div>
            <div className="text-sm text-gray-600 flex items-center gap-4">
              {!isBlankMode && !isNegativeMode && !isTestMode && (
                <>
                  {selectionStart && selectionEnd && (
                    <p>
                      Selected: {getColumnLabel(selectionStart.col)}{selectionStart.row + 1}
                      {(selectionStart.row !== selectionEnd.row || selectionStart.col !== selectionEnd.col) &&
                        `:${getColumnLabel(selectionEnd.col)}${selectionEnd.row + 1}`}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={clearAll}
              className="px-4 py-2 rounded-md font-medium transition-colors bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800 flex items-center gap-2"
            >
              <Trash2 size={16} /> Clear All
            </button>
            <button
              onClick={clearColors}
              className="px-4 py-2 rounded-md font-medium transition-colors bg-red-500 text-white hover:bg-red-600 active:bg-red-700 flex items-center gap-2"
            >
              <Eraser size={16} /> Clear Colors
            </button>
            <button
              onClick={toggleBlankMode}
              className={`px-4 py-2 rounded-md font-medium transition-colors
                ${isBlankMode
                  ? 'bg-blue-200 text-blue-800 hover:bg-blue-300'
                  : 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700'}`}
            >
              Blank
            </button>
            <button
              onClick={toggleNegativeMode}
              className={`px-4 py-2 rounded-md font-medium transition-colors
                ${isNegativeMode
                  ? 'bg-yellow-200 text-yellow-800 hover:bg-yellow-300'
                  : 'bg-yellow-500 text-white hover:bg-yellow-600 active:bg-yellow-700'}`}
            >
              Negative Control
            </button>
            <button
              onClick={toggleTestMode}
              className={`px-4 py-2 rounded-md font-medium transition-colors
                ${isTestMode
                  ? 'bg-green-200 text-green-800 hover:bg-green-300'
                  : 'bg-green-500 text-white hover:bg-green-600 active:bg-green-700'}`}
            >
              Test Value
            </button>
          </div>
        </div>

        {/* Static Table */}
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table 
            className="border-collapse table-fixed"
            onMouseLeave={() => {
              setIsBottomDragging(false);
              setBottomSelectionStart(null);
              setBottomSelectionEnd(null);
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
                    const cell = cellData[`${rowIndex}-${colIndex}`];
                    const groupKey = `group${activeGroup}` as 'group1' | 'group2' | 'group3';
                    const groupData = cell?.[groupKey];
                    const normalizedValue = groupData?.isColored &&
                      ((groupData?.isTest && cell?.value) || (groupData?.isNegative && cell?.value))
                        ? calculateNormalizedValue(cell.value, groupData.isNegative)
                        : '';
                    const cellKey = `${rowIndex}-${colIndex}`;
                    const mergeLabel = mergeLabels[cellKey];
                    
                    return (
                      <td
                        key={colIndex}
                        className={`w-24 h-12 border border-gray-300 p-1 text-center transition-colors relative
                          ${isCellSelected(rowIndex, colIndex, true)
                            ? isMergeMode
                              ? 'bg-purple-200 border-purple-400'
                              : 'bg-gray-200'
                            : isCellColored(rowIndex, colIndex)
                              ? isCellNegative(rowIndex, colIndex)
                                ? 'bg-yellow-100 border-yellow-300'
                                : isCellTest(rowIndex, colIndex)
                                  ? 'bg-green-100 border-green-300'
                                  : 'bg-blue-100 border-blue-300'
                              : ''}
                          ${isMergeMode ? 'cursor-pointer hover:bg-purple-50' : 'cursor-cell'}`}
                        onMouseDown={(e) => handleBottomMouseDown(rowIndex, colIndex, e)}
                        onMouseEnter={() => handleBottomMouseEnter(rowIndex, colIndex)}
                        onMouseUp={handleBottomMouseUp}
                        style={{ userSelect: 'none' }}
                      >
                        {normalizedValue}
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
          <>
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
                                  : 'bg-blue-100 border-blue-300'
                              : ''}`}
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

            {/* Column Averages Table */}
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
              <div className="p-4 bg-blue-50 border-b border-blue-200 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-blue-800">Column Averages</h3>
                  <p className="text-sm text-blue-600">
                    Average values for each column in the merged data
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={copyAverageTable}
                    className="px-3 py-2 rounded-md font-medium transition-colors bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 flex items-center gap-2 text-sm"
                  >
                    <Copy size={14} /> {averageCopyButtonStates.copy ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={copyAverageTableTransposed}
                    className="px-3 py-2 rounded-md font-medium transition-colors bg-green-500 text-white hover:bg-green-600 active:bg-green-700 flex items-center gap-2 text-sm"
                  >
                    <RotateCcw size={14} /> {averageCopyButtonStates.transpose ? 'Copied' : 'Copy Transpose'}
                  </button>
                </div>
              </div>
              <table className="border-collapse table-fixed">
                <tbody>
                  <tr>
                    {calculateColumnAverages().map((average, colIndex) => (
                      <td
                        key={colIndex}
                        className="w-24 h-12 border border-gray-300 p-1 text-center font-bold bg-gray-50"
                      >
                        {average}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Independent Variable Values Table */}
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
              <div className="p-4 bg-amber-50 border-b border-amber-200 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-amber-800">Enter the independent-variable values for each column to generate the graph</h3>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={copyIndependentVariables}
                    className="px-3 py-2 rounded-md font-medium transition-colors bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 flex items-center gap-2 text-sm"
                  >
                    <Copy size={14} /> {independentVarCopyButtonStates.copy ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={copyIndependentVariablesTransposed}
                    className="px-3 py-2 rounded-md font-medium transition-colors bg-green-500 text-white hover:bg-green-600 active:bg-green-700 flex items-center gap-2 text-sm"
                  >
                    <RotateCcw size={14} /> {independentVarCopyButtonStates.transpose ? 'Copied' : 'Copy Transpose'}
                  </button>
                </div>
              </div>
              <table className="border-collapse table-fixed">
                <tbody>
                  <tr>
                    {independentVariables.map((value, colIndex) => (
                      <td
                        key={colIndex}
                        className="w-24 h-12 border border-gray-300 p-1 text-center bg-white"
                      >
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => handleIndependentVarChange(colIndex, e.target.value)}
                          className="w-full h-full text-center outline-none focus:bg-amber-50 transition-colors"
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Axis Labels Section and Graph - Side by Side */}
            <div className="flex gap-6 items-start">
              {/* Axis Labels Section */}
              <div className="bg-white rounded-lg shadow-md p-6 flex-shrink-0" style={{ width: '340px' }}>
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Graph Settings</h3>

                <div className="flex flex-col space-y-6">
                  {/* Curve Fitting Method */}
                  <div className="space-y-3">
                    <label className="block">
                      <span className="text-base font-medium text-black">Curve Fitting Method</span>
                      <select
                        value={curveFittingMethod}
                        onChange={(e) => setCurveFittingMethod(e.target.value as '3pl' | '2pl' | '4pl' | '5pl' | 'linear' | 'polynomial' | '3pl-linear' | '4pl-linear')}
                        className="mt-2 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      >
                        <optgroup label="Log-axis">
                          <option value="3pl">3PL (3-Parameter Logistic, Bottom=0)</option>
                          <option value="2pl">2PL (2-Parameter Logistic, Top=100, Bottom=0)</option>
                          <option value="4pl">4PL (4-Parameter Logistic)</option>
                          <option value="5pl">5PL (5-Parameter Logistic)</option>
                        </optgroup>
                        <optgroup label="Linear axis">
                          <option value="3pl-linear">3PL Linear (Top=100, Bottom=0)</option>
                          <option value="4pl-linear">4PL Linear</option>
                          <option value="linear">Linear Regression</option>
                          <option value="polynomial">Polynomial (degree 2)</option>
                        </optgroup>
                      </select>
                    </label>

                    {/* Curve Mode Selection */}
                    <div className="space-y-1">
                      <span className="text-base font-medium text-black">Curve Direction</span>
                      <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="curveMode"
                            value="IC"
                            checked={curveMode === 'IC'}
                            onChange={() => setCurveMode('IC')}
                            className="cursor-pointer"
                          />
                          <span className="text-gray-700">IC (Decreasing)</span>
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="curveMode"
                            value="EC"
                            checked={curveMode === 'EC'}
                            onChange={() => setCurveMode('EC')}
                            className="cursor-pointer"
                          />
                          <span className="text-gray-700">EC (Increasing)</span>
                        </label>
                      </div>
                    </div>

                    {/* X-Axis Scale Selection */}
                    <div className="space-y-1">
                      <span className="text-base font-medium text-black">X-Axis Scale</span>
                      <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="axisScale"
                            value="linear"
                            checked={axisScale === 'linear'}
                            onChange={() => setAxisScale('linear')}
                            className="cursor-pointer"
                          />
                          <span className="text-gray-700">Linear</span>
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="axisScale"
                            value="log2"
                            checked={axisScale === 'log2'}
                            onChange={() => setAxisScale('log2')}
                            className="cursor-pointer"
                          />
                          <span className="text-gray-700">Log2</span>
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="axisScale"
                            value="log10"
                            checked={axisScale === 'log10'}
                            onChange={() => setAxisScale('log10')}
                            className="cursor-pointer"
                          />
                          <span className="text-gray-700">Log10</span>
                        </label>
                      </div>
                    </div>

                    {/* Theme Selection */}
                    <div className="space-y-1">
                      <span className="text-base font-medium text-black">Graph Theme</span>
                      <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="graphTheme"
                            value="default"
                            checked={graphTheme === 'default'}
                            onChange={() => setGraphTheme('default')}
                            className="cursor-pointer"
                          />
                          <span className="text-gray-700">Default</span>
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="graphTheme"
                            value="black"
                            checked={graphTheme === 'black'}
                            onChange={() => setGraphTheme('black')}
                            className="cursor-pointer"
                          />
                          <span className="text-gray-700">Black</span>
                        </label>
                      </div>
                    </div>

                    {/* EC50/IC50 Label Toggle */}
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showEC50Label}
                        onChange={(e) => setShowEC50Label(e.target.checked)}
                        className="rounded cursor-pointer"
                      />
                      <span className="text-gray-700">Show {curveMode}50 on Graph</span>
                    </label>

                    {/* Standard Deviation Toggle */}
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showStandardDeviation}
                        onChange={(e) => setShowStandardDeviation(e.target.checked)}
                        className="rounded cursor-pointer"
                      />
                      <span className="text-gray-700">Show Standard Deviation</span>
                    </label>
                  </div>

                  {/* X-Axis Section */}
                  <div className="space-y-3">
                    <label className="block">
                      <span className="text-sm font-medium text-gray-700">X-Axis Label</span>
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={xAxisLabel}
                          onChange={(e) => setXAxisLabel(e.target.value)}
                          className="w-40 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          placeholder="Enter X-axis label"
                        />
                        <select
                          value={xAxisUnit}
                          onChange={(e) => setXAxisUnit(e.target.value)}
                          className="w-28 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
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
                    </label>
                  </div>

                  {/* Y-Axis Section */}
                  <div className="space-y-2">
                    <label className="block">
                      <span className="text-sm font-medium text-gray-700">Y-Axis Label</span>
                      <input
                        type="text"
                        value={yAxisLabel}
                        onChange={(e) => setYAxisLabel(e.target.value)}
                        className="mt-2 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        placeholder="Enter Y-axis label"
                      />
                      <span className="mt-1 text-xs text-gray-500 block">Default: Viability (%)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Viability Curve Graph */}
              <div className="flex-grow">
                <ViabilityCurve
                  independentVariables={independentVariables}
                  columnAverages={calculateColumnAverages()}
                  columnStandardDeviations={calculateColumnStandardDeviations()}
                  xAxisLabel={xAxisLabel && xAxisUnit ? `${xAxisLabel} ${xAxisUnit}` : xAxisLabel || 'Concentration'}
                  yAxisLabel={yAxisLabel || 'Viability (%)'}
                  curveFittingMethod={curveFittingMethod}
                  axisScale={axisScale}
                  showEC50Label={showEC50Label}
                  showStandardDeviation={showStandardDeviation}
                  curveMode={curveMode}
                  theme={graphTheme}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;