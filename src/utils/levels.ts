/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Level, LevelCell, AvailableFold, PathEdge, PhysicalCellState } from '../types';

// Helper to generate horizontal path edges (West-Center-East)
const makeHPath = (): PathEdge[] => [
  { fromNode: 3, toNode: 4 },
  { fromNode: 4, toNode: 5 }
];

// Helper to generate vertical path edges (North-Center-South)
const makeVPath = (): PathEdge[] => [
  { fromNode: 1, toNode: 4 },
  { fromNode: 4, toNode: 7 }
];

// Helper to make a curved path L-bend
const makeCurveNE = (): PathEdge[] => [
  { fromNode: 1, toNode: 4 },
  { fromNode: 4, toNode: 5 }
];

const makeCurveNW = (): PathEdge[] => [
  { fromNode: 1, toNode: 4 },
  { fromNode: 4, toNode: 3 }
];

const makeCurveSE = (): PathEdge[] => [
  { fromNode: 7, toNode: 4 },
  { fromNode: 4, toNode: 5 }
];

const makeCurveSW = (): PathEdge[] => [
  { fromNode: 7, toNode: 4 },
  { fromNode: 4, toNode: 3 }
];

// Three-way T-junctions
const makeTPathS = (): PathEdge[] => [
  { fromNode: 3, toNode: 4 },
  { fromNode: 4, toNode: 5 },
  { fromNode: 4, toNode: 7 }
];

const makeTPathN = (): PathEdge[] => [
  { fromNode: 3, toNode: 4 },
  { fromNode: 4, toNode: 5 },
  { fromNode: 4, toNode: 1 }
];

export const levelData: Level[] = [
  {
    id: 1,
    name: "The First Crease",
    phase: "Phase 1: Wonder",
    description: "A wide canyon separates you from the objective. Fold the left edge of the page over the right to bridge the abyss.",
    hint: "Click the crease button 'Fold Left over Right' on the bottom control bar or hover over the crease indicator to preview the fold.",
    gridRows: 4,
    gridCols: 4,
    startCell: { row: 1, col: 0, node: 3 },
    goalCell: { row: 1, col: 3, node: 5 },
    cells: [
      // Row 1 carries the path. (1, 1) and (1, 2) are completely empty/canyons
      { row: 1, col: 0, type: 'source', edges: makeHPath(), description: "Your starting ground" },
      { row: 1, col: 3, type: 'goal', edges: makeHPath(), description: "The glowing amulet" },
    ],
    allowedFolds: [
      {
        id: "v-fold-center",
        name: "Center Crease (Vertical)",
        type: "vertical",
        creaseIndex: 1.5,
        direction: "right"
      }
    ]
  },
  {
    id: 2,
    name: "Distant Resonances",
    phase: "Phase 2: Discovery",
    description: "A key sits isolated on a floating fragment. You'll need to reach it, collect it, and then unfold the map to access the gated exit portal.",
    hint: "Fold the bottom half up to overlay the key fragment, collect it, then unfold the paper to return to the original corridor to unlock the gateway.",
    gridRows: 4,
    gridCols: 4,
    startCell: { row: 0, col: 0, node: 1 },
    goalCell: { row: 0, col: 3, node: 5 },
    keyCell: { row: 3, col: 1, node: 4 }, // The key is floating far away at bottom row
    gateCell: { row: 0, col: 2, node: 3 }, // Gated door on the upper path
    cells: [
      // Upper pathway
      { row: 0, col: 0, type: 'source', edges: makeHPath(), description: "Starting canyon" },
      { row: 0, col: 1, type: 'normal', edges: makeHPath(), description: "Path leading to a door" },
      { row: 0, col: 2, type: 'gate', edges: makeHPath(), description: "Runic Locked Gateway" },
      { row: 0, col: 3, type: 'goal', edges: makeHPath(), description: "Ancient Portal Entrance" },
      
      // Floating island with key at bottom
      { row: 3, col: 1, type: 'key', edges: makeVPath(), description: "Golden Crease Key" }
    ],
    allowedFolds: [
      {
        id: "h-fold-center",
        name: "Center Crease (Horizontal)",
        type: "horizontal",
        creaseIndex: 1.5,
        direction: "up" // folding bottom up onto top
      }
    ]
  },
  {
    id: 3,
    name: "The Staircase Overlap",
    phase: "Phase 3: Experimentation",
    description: "Two parallel straight paths lie disjoint. By using a horizontal fold, you can form an interlocking vertical pathway to climb between floors.",
    hint: "First step onto the center column, then fold horizontally so that the bottom vertical path intersects with your position, letting you walk up.",
    gridRows: 4,
    gridCols: 4,
    startCell: { row: 3, col: 0, node: 3 },
    goalCell: { row: 0, col: 3, node: 5 },
    cells: [
      // Bottom street (Row 3, column 0 and 1)
      { row: 3, col: 0, type: 'source', edges: makeHPath(), description: "Bottom Path" },
      { row: 3, col: 1, type: 'normal', edges: makeCurveNW(), description: "L-junction turning North" }, // curves North
      { row: 2, col: 1, type: 'normal', edges: makeVPath(), description: "Ladder going North" },
      
      // Top street (Row 0, column 2 and 3)
      { row: 1, col: 2, type: 'normal', edges: makeVPath(), description: "Top corridor continuation" },
      { row: 0, col: 2, type: 'normal', edges: makeCurveSE(), description: "L-junction turning East" },
      { row: 0, col: 3, type: 'goal', edges: makeHPath(), description: "High Cliff Goal" }
    ],
    allowedFolds: [
      {
        id: "h-fold-stairs",
        name: "Split Horizon Fold",
        type: "horizontal",
        creaseIndex: 1.5,
        direction: "down" // top folds down onto bottom
      }
    ]
  },
  {
    id: 4,
    name: "Double Crease Enigma",
    phase: "Phase 4: Spatial Confusion",
    description: "Your target is locked. To solve this puzzle, you must perform a complex multi-fold sequence, folding both horizontally and vertically to align multiple disconnected segments simultaneously.",
    hint: "Try folding the vertical crease first to align the key room with the character, then perform the horizontal fold to connect the key room directly to the Locked Gate.",
    gridRows: 4,
    gridCols: 4,
    startCell: { row: 3, col: 0, node: 4 },
    goalCell: { row: 0, col: 1, node: 4 },
    keyCell: { row: 3, col: 2, node: 4 },
    gateCell: { row: 1, col: 1, node: 4 },
    cells: [
      // Stiff corners
      { row: 3, col: 0, type: 'source', edges: makeHPath(), description: "West entrance" },
      { row: 1, col: 1, type: 'gate', edges: makeVPath(), description: "Double Fold Barrier" },
      { row: 0, col: 1, type: 'goal', edges: makeVPath(), description: "Cosmic Chamber" },
      { row: 3, col: 2, type: 'key', edges: makeCurveNE(), description: "Star Key Fragment" },
      { row: 0, col: 3, type: 'normal', edges: makeHPath(), description: "Pathway connector fragment" }
    ],
    allowedFolds: [
      {
        id: "v-fold-double",
        name: "West Fold (Vertical)",
        type: "vertical",
        creaseIndex: 1.5,
        direction: "right"
      },
      {
         id: "h-fold-double",
         name: "South Fold (Horizontal)",
         type: "horizontal",
         creaseIndex: 1.5,
         direction: "up"
      }
    ]
  },
  {
    id: 5,
    name: "The Diagonal Slippage",
    phase: "Phase 5: Breakthrough",
    description: "Geometry bends sideways. A diagonal fold across the corner flips cells across the main axis, shifting North and East to bypass a solid wall.",
    hint: "Toggle the 'Diagonal Corner Fold'. This mirrors the top-left section onto the main diagonal, swinging the northern canyon wall into a continuous bridge.",
    gridRows: 4,
    gridCols: 4,
    startCell: { row: 0, col: 0, node: 4 },
    goalCell: { row: 2, col: 2, node: 4 },
    cells: [
      { row: 0, col: 0, type: 'source', edges: makeHPath(), description: "Unstable origin" },
      { row: 0, col: 2, type: 'normal', edges: makeCurveNW(), description: "Shedding walkway" },
      { row: 2, col: 0, type: 'normal', edges: makeCurveSE(), description: "Shifted walkway" },
      { row: 2, col: 2, type: 'goal', edges: makeVPath(), description: "The Singularity Goal" }
    ],
    allowedFolds: [
      {
        id: "diag-fold-corner",
        name: "Diagonal Corner Crease",
        type: "diagonal",
        creaseIndex: 1.0,
        direction: "diagonal_down"
      }
    ]
  },
  {
    id: 6,
    name: "The Topology Masterwork",
    phase: "Phase 6: Mastery",
    description: "The grand synthesis. Fold memory is fully unlocked. You have access to vertical, horizontal, AND diagonal folds. Navigate a recursive grid to achieve spatial ascension.",
    hint: "Use a sequence of folding bottom UP, then left RIGHT, to collapse the world into a tiny 1x1 overlapping workspace containing both key and goal simultaneously.",
    gridRows: 4,
    gridCols: 4,
    startCell: { row: 0, col: 0, node: 4 },
    goalCell: { row: 1, col: 3, node: 4 },
    keyCell: { row: 3, col: 2, node: 4 },
    gateCell: { row: 1, col: 2, node: 4 },
    cells: [
      { row: 0, col: 0, type: 'source', edges: makeHPath(), description: "Ultimate workspace start" },
      { row: 1, col: 2, type: 'gate', edges: makeTPathS(), description: "Infinity Lockey" },
      { row: 1, col: 3, type: 'goal', edges: makeHPath(), description: "Ascension Portal" },
      { row: 3, col: 2, type: 'key', edges: makeVPath(), description: "Final Key Catalyst" },
      { row: 2, col: 0, type: 'normal', edges: makeCurveNE(), description: "Helper corner" }
    ],
    allowedFolds: [
      {
        id: "v-fold-master",
        name: "EastCrease (V)",
        type: "vertical",
        creaseIndex: 1.5,
        direction: "right"
      },
      {
        id: "h-fold-master",
        name: "SouthCrease (H)",
        type: "horizontal",
        creaseIndex: 1.5,
        direction: "up"
      }
    ]
  }
];

// Helper to calculate the active cell positions and flips in real time
export function computePhysicalCellStates(
  level: Level,
  activeFolds: { [foldId: string]: boolean }
): PhysicalCellState[] {
  // Initialize grid cell positions
  const states: PhysicalCellState[] = [];
  
  // Fill 4x4 matrix representation
  for (let r = 0; r < level.gridRows; r++) {
    for (let c = 0; c < level.gridCols; c++) {
      states.push({
        origRow: r,
        origCol: c,
        pr: r,
        pc: c,
        flipH: false,
        flipV: false,
        diagonalFlip: false,
        zIndex: 0,
        visible: true
      });
    }
  }

  // Sequentially apply all active folds defined in the level
  level.allowedFolds.forEach((fold) => {
    const isFolded = activeFolds[fold.id];
    if (!isFolded) return; // ignore inactive folds

    states.forEach((state) => {
      if (fold.type === 'vertical') {
        const crease = fold.creaseIndex; // e.g., 1.5
        if (fold.direction === 'right') {
          // Left folds onto Right
          if (state.pc < crease) {
            state.pc = crease + (crease - state.pc);
            state.flipH = !state.flipH;
            state.zIndex += 1;
          }
        } else if (fold.direction === 'left') {
          // Right folds onto Left
          if (state.pc > crease) {
            state.pc = crease - (state.pc - crease);
            state.flipH = !state.flipH;
            state.zIndex += 1;
          }
        }
      } else if (fold.type === 'horizontal') {
        const crease = fold.creaseIndex; // e.g., 1.5
        if (fold.direction === 'up') {
          // Bottom folds up onto Top
          if (state.pr > crease) {
            state.pr = crease - (state.pr - crease);
            state.flipV = !state.flipV;
            state.zIndex += 1;
          }
        } else if (fold.direction === 'down') {
          // Top folds down onto Bottom
          if (state.pr < crease) {
            state.pr = crease + (crease - state.pr);
            state.flipV = !state.flipV;
            state.zIndex += 1;
          }
        }
      } else if (fold.type === 'diagonal') {
        // Diagonal folder (e.g. swap along coordinate diagonal)
        // Crease index defines sum threshold.
        // Let's say we fold top-left (pr + pc < 2) along diagonal (swap x and y)
        if (state.pr + state.pc < 2) {
          const temp = state.pr;
          state.pr = state.pc;
          state.pc = temp;
          state.diagonalFlip = !state.diagonalFlip;
          state.zIndex += 1;
        }
      }
    });
  });

  return states;
}

// Map a node index (0-8) inside cell (r, c) to absolute real map coordinates based on flips
export function getNodePhysicalPos(
  nodeId: number,
  cellState: PhysicalCellState
): { px: number; py: number } {
  const ox = nodeId % 3;
  const oy = Math.floor(nodeId / 3);

  let lx = ox;
  let ly = oy;

  if (cellState.flipH) {
    lx = 2 - lx;
  }
  if (cellState.flipV) {
    ly = 2 - ly;
  }
  if (cellState.diagonalFlip) {
    const temp = lx;
    lx = ly;
    ly = temp;
  }

  // To make adjacent cells touch perfectly:
  // Cell physical col pc lies at layout position, sub-pos is lx.
  // Physical X coordinate can be computed as:
  const px = cellState.pc * 3 + lx;
  const py = cellState.pr * 3 + ly;

  return { px, py };
}

export interface GraphEdge {
  from: { row: number; col: number; node: number };
  to: { row: number; col: number; node: number };
  type: 'internal' | 'original-adjacent' | 'overlap-contact' | 'brought-together';
}

// Build list of all walkable connections between all nodes across the map
export function computeGraphEdges(
  level: Level,
  physicalStates: PhysicalCellState[],
  gateUnlocked: boolean
): GraphEdge[] {
  const edges: GraphEdge[] = [];
  
  // Create quick lookup of cell type and original definition
  const cellsMap = new Map<string, LevelCell>();
  level.cells.forEach(c => cellsMap.set(`${c.row},${c.col}`, c));

  const statesMap = new Map<string, PhysicalCellState>();
  physicalStates.forEach(s => statesMap.set(`${s.origRow},${s.origCol}`, s));

  // Find all cells that actually exist / carry paths
  const activeCells = level.cells;

  // 1. Internal Cell Paths (Local traversing)
  activeCells.forEach(cell => {
    // If it's a gate and locked, don't allow crossing its internal nodes
    if (cell.type === 'gate' && !gateUnlocked) return;
    
    const state = statesMap.get(`${cell.row},${cell.col}`);
    if (!state) return;

    cell.edges.forEach(edge => {
      edges.push({
        from: { row: cell.row, col: cell.col, node: edge.fromNode },
        to: { row: cell.row, col: cell.col, node: edge.toNode },
        type: 'internal'
      });
    });
  });

  // 2. Original Adjacent Hinge Connections (Crease preservation)
  // Two adjacent columns or rows are connected at their hinge.
  for (let i = 0; i < activeCells.length; i++) {
    for (let j = i + 1; j < activeCells.length; j++) {
      const c1 = activeCells[i];
      const c2 = activeCells[j];

      // Horizontal neighbors originally: col and col + 1 in the same row
      if (c1.row === c2.row && Math.abs(c1.col - c2.col) === 1) {
        const leftCell = c1.col < c2.col ? c1 : c2;
        const rightCell = c1.col < c2.col ? c2 : c1;
        // East node of left (5) connects to West node of right (3)
        edges.push({
          from: { row: leftCell.row, col: leftCell.col, node: 5 },
          to: { row: rightCell.row, col: rightCell.col, node: 3 },
          type: 'original-adjacent'
        });
      }

      // Vertical neighbors originally: row and row + 1 in the same col
      if (c1.col === c2.col && Math.abs(c1.row - c2.row) === 1) {
        const topCell = c1.row < c2.row ? c1 : c2;
        const bottomCell = c1.row < c2.row ? c2 : c1;
        // South node of top (7) connects to North node of bottom (1)
        edges.push({
          from: { row: topCell.row, col: topCell.col, node: 7 },
          to: { row: bottomCell.row, col: bottomCell.col, node: 1 },
          type: 'original-adjacent'
        });
      }
    }
  }

  // Compute physical coordinate values for all nodes in active cells
  interface ResolvedNode {
    row: number;
    col: number;
    node: number;
    px: number;
    py: number;
    zIndex: number;
  }

  const nodesList: ResolvedNode[] = [];
  activeCells.forEach(cell => {
    // Collect all nodes referenced in this cells edges
    if (cell.type === 'gate' && !gateUnlocked) return;
    const nodeSet = new Set<number>();
    cell.edges.forEach(e => {
      nodeSet.add(e.fromNode);
      nodeSet.add(e.toNode);
    });

    const state = statesMap.get(`${cell.row},${cell.col}`);
    if (state) {
      nodeSet.forEach(nodeId => {
        const { px, py } = getNodePhysicalPos(nodeId, state);
        nodesList.push({
          row: cell.row,
          col: cell.col,
          node: nodeId,
          px,
          py,
          zIndex: state.zIndex
        });
      });
    }
  });

  // 3. Overlapping Node Connections (Contact Portals across stacks)
  // Two different nodes from different cells reside at identical (px, py) physical location
  for (let i = 0; i < nodesList.length; i++) {
    for (let j = i + 1; j < nodesList.length; j++) {
      const n1 = nodesList[i];
      const n2 = nodesList[j];

      if (n1.row === n2.row && n1.col === n2.col) continue; // skip same cell

      // If they are physically at the exact same point in layered space
      if (n1.px === n2.px && n1.py === n2.py) {
        edges.push({
          from: { row: n1.row, col: n1.col, node: n1.node },
          to: { row: n2.row, col: n2.col, node: n2.node },
          type: 'overlap-contact'
        });
      }
    }
  }

  // 4. Brought-Together Adjacencies (Boundary edge matches brought together by folding)
  // An East node of physical col C touches West node of physical col C+1 at the same physical Y
  for (let i = 0; i < nodesList.length; i++) {
    for (let j = i + 1; j < nodesList.length; j++) {
      const n1 = nodesList[i];
      const n2 = nodesList[j];

      if (n1.row === n2.row && n1.col === n2.col) continue; // skip same cell

      // Look at Z-levels. Must be stacked nearby or same layer
      const sameLayer = n1.zIndex === n2.zIndex;

      if (sameLayer) {
        // Horizontal contact: n1 is West of n2 or vice versa
        // Check if one node is East-edge of coordinate, and the other is West-edge
        // Node physical columns adjacent, math physical X values adjacent
        if (Math.abs(n1.px - n2.px) === 1 && n1.py === n2.py) {
          edges.push({
            from: { row: n1.row, col: n1.col, node: n1.node },
            to: { row: n2.row, col: n2.col, node: n2.node },
            type: 'brought-together'
          });
        }

        // Vertical contact: n1 is North of n2 or vice versa
        if (Math.abs(n1.py - n2.py) === 1 && n1.px === n2.px) {
          edges.push({
            from: { row: n1.row, col: n1.col, node: n1.node },
            to: { row: n2.row, col: n2.col, node: n2.node },
            type: 'brought-together'
          });
        }
      }
    }
  }

  return edges;
}

// Find all reachable nodes from the current position using a simple BFS
export function findReachableNodes(
  start: { row: number; col: number; node: number },
  edges: GraphEdge[]
): string[] {
  const visited = new Set<string>();
  const queue: { row: number; col: number; node: number }[] = [start];
  
  const startKey = `${start.row},${start.col},${start.node}`;
  visited.add(startKey);

  // Build adjacency list for speedy queries
  const adj = new Map<string, { row: number; col: number; node: number }[]>();
  
  edges.forEach(e => {
    const k1 = `${e.from.row},${e.from.col},${e.from.node}`;
    const k2 = `${e.to.row},${e.to.col},${e.to.node}`;

    if (!adj.has(k1)) adj.set(k1, []);
    if (!adj.has(k2)) adj.set(k2, []);

    adj.get(k1)!.push(e.to);
    adj.get(k2)!.push(e.from); // it's an undirected graph of pathways
  });

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const currKey = `${curr.row},${curr.col},${curr.node}`;
    
    const neighbors = adj.get(currKey) || [];
    for (const neighbor of neighbors) {
      const neighborKey = `${neighbor.row},${neighbor.col},${neighbor.node}`;
      if (!visited.has(neighborKey)) {
        visited.add(neighborKey);
        queue.push(neighbor);
      }
    }
  }

  return Array.from(visited);
}
