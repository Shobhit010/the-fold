/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PathEdge {
  fromNode: number; // 0 to 8 local index
  toNode: number;   // 0 to 8 local index
}

export type CellType = 'normal' | 'source' | 'goal' | 'key' | 'gate' | 'obstacle' | 'portal';

export interface LevelCell {
  row: number;
  col: number;
  type: CellType;
  edges: PathEdge[]; // internal walkable path edges
  description?: string;
  isUnlocked?: boolean; // For gates
}

export interface Level {
  id: number;
  name: string;
  phase: string; // e.g. "Phase 1: Wonder", "Phase 2: Discovery"
  description: string;
  hint: string;
  gridRows: number;
  gridCols: number;
  cells: LevelCell[];
  startCell: { row: number; col: number; node: number };
  goalCell: { row: number; col: number; node: number };
  keyCell?: { row: number; col: number; node: number };
  gateCell?: { row: number; col: number; node: number };
  allowedFolds: AvailableFold[];
}

export type FoldDirection = 'right' | 'left' | 'down' | 'up' | 'diagonal_down';

export interface AvailableFold {
  id: string;
  name: string;
  type: 'vertical' | 'horizontal' | 'diagonal';
  creaseIndex: number; // e.g., 1.5 is center crease of a 4-wide grid
  direction: FoldDirection;
  locked?: boolean;
}

export interface ActiveFoldState {
  foldId: string;
  active: boolean;
}

export interface PhysicalCellState {
  origRow: number;
  origCol: number;
  pr: number; // Current physical row
  pc: number; // Current physical col
  flipH: boolean;
  flipV: boolean;
  diagonalFlip: boolean;
  zIndex: number;
  visible: boolean;
}

export interface GameState {
  currentLevelId: number;
  activeFolds: {[foldId: string]: boolean};
  playerPos: { row: number; col: number; node: number };
  hasKey: boolean;
  gateUnlocked: boolean;
  levelCompleted: boolean;
  movesCount: number;
  timer: number;
  isHighContrast: boolean;
  isReducedMotion: boolean;
  isMuted: boolean;
}
