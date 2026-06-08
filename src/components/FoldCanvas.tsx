/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Level, LevelCell, PhysicalCellState, AvailableFold } from '../types';
import { getNodePhysicalPos, GraphEdge } from '../utils/levels';
import { gameAudio } from '../utils/audio';
import { Zap, HelpCircle } from 'lucide-react';

interface FoldCanvasProps {
  level: Level;
  physicalStates: PhysicalCellState[];
  graphEdges: GraphEdge[];
  reachableKeys: string[];
  playerPos: { row: number; col: number; node: number };
  hasKey: boolean;
  gateUnlocked: boolean;
  onNodeClick: (row: number, col: number, node: number) => void;
  activeFolds: { [foldId: string]: boolean };
  onToggleFold: (foldId: string) => void;
  hoveredFoldId: string | null;
  setHoveredFoldId: (id: string | null) => void;
  isHighContrast: boolean;
  isReducedMotion: boolean;
}

// Coordinates map for relative node positions inside a cell
export const NODE_COORDS: { [key: number]: { x: number; y: number } } = {
  0: { x: 15, y: 15 }, // Top Left
  1: { x: 50, y: 0 },  // North boundary
  2: { x: 85, y: 15 }, // Top Right
  3: { x: 0, y: 50 },  // West boundary
  4: { x: 50, y: 50 }, // Center
  5: { x: 100, y: 50 },// East boundary
  6: { x: 15, y: 85 }, // Bottom Left
  7: { x: 50, y: 100 },// South boundary
  8: { x: 85, y: 85 }, // Bottom Right
};

export default function FoldCanvas({
  level,
  physicalStates,
  graphEdges,
  reachableKeys,
  playerPos,
  hasKey,
  gateUnlocked,
  onNodeClick,
  activeFolds,
  onToggleFold,
  hoveredFoldId,
  setHoveredFoldId,
  isHighContrast,
  isReducedMotion,
}: FoldCanvasProps) {
  
  // Group states by original coordinates
  const statesByCoord = useMemo(() => {
    const map = new Map<string, PhysicalCellState>();
    physicalStates.forEach((s) => map.set(`${s.origRow},${s.origCol}`, s));
    return map;
  }, [physicalStates]);

  // Find cell details
  const cellDetails = useMemo(() => {
    const map = new Map<string, LevelCell>();
    level.cells.forEach((c) => map.set(`${c.row},${c.col}`, c));
    return map;
  }, [level.cells]);

  // Active player's physical coordinates
  const playerPhysicalPos = useMemo(() => {
    const pState = statesByCoord.get(`${playerPos.row},${playerPos.col}`);
    if (!pState) return { x: 0, y: 0 };
    const pCoords = NODE_COORDS[playerPos.node];
    
    let lx = pCoords.x;
    let ly = pCoords.y;

    if (pState.flipH) lx = 100 - lx;
    if (pState.flipV) ly = 100 - ly;
    if (pState.diagonalFlip) {
      const temp = lx;
      lx = ly;
      ly = temp;
    }

    // Physical position of cell on board
    const cellWidth = 120; // coordinate size
    const cellSpacing = 12; // spacer gap
    const cellUnit = cellWidth + cellSpacing;
    const ax = pState.pc * cellUnit + (lx / 100) * cellWidth;
    const ay = pState.pr * cellUnit + (ly / 100) * cellWidth;

    return { x: ax, y: ay };
  }, [playerPos, statesByCoord]);

  // Check if a node is the destination/goal
  const isGoalNode = (r: number, c: number, n: number) => {
    return level.goalCell.row === r && level.goalCell.col === c && level.goalCell.node === n;
  };

  // Check if a node is the Key catalyst
  const isKeyNode = (r: number, c: number, n: number) => {
    return level.keyCell && level.keyCell.row === r && level.keyCell.col === c && level.keyCell.node === n;
  };

  // Check if a cell is currently folded / stacked over
  const getIsCellFolded = (r: number, c: number) => {
    const state = statesByCoord.get(`${r},${c}`);
    return state ? state.zIndex > 0 : false;
  };

  const getCellColor = (type: string, isFolded: boolean) => {
    if (isHighContrast) {
      switch (type) {
        case 'source': return 'bg-amber-100 border-amber-600 text-amber-950';
        case 'goal': return 'bg-sky-200 border-sky-700 text-sky-950';
        case 'key': return 'bg-yellow-100 border-yellow-600 text-yellow-950';
        case 'gate': return 'bg-rose-100 border-rose-600 text-rose-950';
        default: return 'bg-zinc-100 border-zinc-600';
      }
    }

    // Standard Sophisticated Dark high-design palette
    const baseClass = isFolded 
      ? 'bg-[#18191d]/90 shadow-inner border-[#D4AF37]/35 text-white/90' 
      : 'bg-[#101114] border-white/5 shadow-xl text-[#E0E0E0]';

    switch (type) {
      case 'source': return `${baseClass} border-gold/45 shadow-[inset_0_0_12px_rgba(212,175,55,0.08)]`;
      case 'goal': return isFolded ? 'bg-[#0f242e]/90 shadow-inner border-cyan-500/30' : 'bg-[#0c1f28] border-cyan-500/25';
      case 'key': return isFolded ? 'bg-[#292215]/90 shadow-inner border-amber-500/30' : 'bg-[#211a0f] border-amber-500/25';
      case 'gate': return isFolded ? 'bg-[#2c1318]/90 shadow-inner border-rose-500/30' : 'bg-[#240d12] border-rose-500/25';
      default: return baseClass;
    }
  };

  const cellWidth = 120;
  const cellSpacing = 12;
  const totalWidth = level.gridCols * cellWidth + (level.gridCols - 1) * cellSpacing;
  const totalHeight = level.gridRows * cellWidth + (level.gridRows - 1) * cellSpacing;

  return (
    <div className="flex flex-col items-center justify-center w-full select-none">
      {/* 3D Paper Arena */}
      <div 
        className="relative overflow-visible p-8 flex items-center justify-center scale-90 sm:scale-100"
        style={{
          perspective: isReducedMotion ? undefined : '1300px',
          width: totalWidth + 90,
          height: totalHeight + 90,
        }}
      >
        {/* Background Paper Shadow Sheet */}
        <div 
          className="absolute rounded-3xl bg-black/40 border border-white/5 shadow-2xl shadow-black/80 transition-all duration-500"
          style={{
            width: totalWidth + 16,
            height: totalHeight + 16,
            top: 36,
            left: 36,
          }}
        />

        {/* Paper Container Arena */}
        <div 
          id="paper-sculpture-board"
          className="relative overflow-visible"
          style={{
            width: totalWidth,
            height: totalHeight,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Render individual grid components */}
          {Array.from({ length: level.gridRows }).map((_, r) => 
            Array.from({ length: level.gridCols }).map((_, c) => {
              const cell = cellDetails.get(`${r},${c}`);
              const state = statesByCoord.get(`${r},${c}`);
              
              if (!state) return null;

              // Animate preview or shadow overlay if currently hovered under fold
              const isAffectedByHoverFold = hoveredFoldId && level.allowedFolds.some(f => {
                if (f.id !== hoveredFoldId) return false;
                if (f.type === 'vertical') {
                  return f.direction === 'right' ? state.pc < f.creaseIndex : state.pc > f.creaseIndex;
                } else if (f.type === 'horizontal') {
                  return f.direction === 'up' ? state.pr > f.creaseIndex : state.pr < f.creaseIndex;
                } else if (f.type === 'diagonal') {
                  return state.pr + state.pc < 2;
                }
                return false;
              });

              // Translate matrix using real physical coords
              const tx = state.pc * (cellWidth + cellSpacing);
              const ty = state.pr * (cellWidth + cellSpacing);

              // Standard paper background styling
              const cellColor = getCellColor(cell ? cell.type : 'obstacle', state.zIndex > 0);

              return (
                <div
                  key={`${r}-${c}`}
                  className={`absolute rounded-xl border ${cellColor} flex flex-col justify-between p-3 select-none backdrop-blur-[1px]`}
                  style={{
                    width: cellWidth,
                    height: cellWidth,
                    transform: `
                      translate3d(${tx}px, ${ty}px, ${state.zIndex * 4}px)
                      rotateY(${state.flipH ? 180 : 0}deg)
                      rotateX(${state.flipV ? 180 : 0}deg)
                      rotateZ(${state.diagonalFlip ? 90 : 0}deg)
                    `,
                    transformOrigin: 'center center',
                    zIndex: 10 + state.zIndex,
                    transition: isReducedMotion ? 'none' : 'transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.5s ease',
                    boxShadow: state.zIndex > 0 
                      ? 'none' 
                      : '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  {/* Subtle paper rib/crease texture */}
                  <div className="absolute inset-0 rounded-xl bg-radial from-transparent to-black/[0.015] pointer-events-none" />

                  {/* Corner fold effects if cell is in focus preview */}
                  {isAffectedByHoverFold && (
                    <div className="absolute inset-0 rounded-xl border border-dashed border-indigo-400 bg-indigo-500/[0.03] animate-pulse pointer-events-none" />
                  )}

                  {/* Inner element details */}
                  <div className="flex items-start justify-between w-full relative z-10 pointer-events-none">
                    <span className="text-[10px] font-mono text-zinc-400 font-bold select-none">
                      {String.fromCharCode(65 + r)}{c + 1}
                    </span>
                    {cell && cell.type === 'key' && !hasKey && (
                      <motion.div 
                        animate={{ scale: [0.95, 1.05, 0.95] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center p-0.5 shadow-md shadow-amber-200"
                      >
                        <Zap className="w-2.5 h-2.5 text-amber-950 fill-amber-900" />
                      </motion.div>
                    )}
                    {cell && cell.type === 'gate' && (
                      <div className={`text-[9px] font-mono font-bold px-1 rounded ${gateUnlocked ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-rose-100 text-rose-800 border border-rose-200'}`}>
                        {gateUnlocked ? 'UNSECURE' : 'LOCKED'}
                      </div>
                    )}
                    {cell && cell.type === 'goal' && (
                      <div className="w-3.5 h-3.5 rounded-sm bg-indigo-500 rotate-45 border border-indigo-200 animate-pulse" />
                    )}
                  </div>

                  {/* Cell Paths SVG Layer */}
                  {cell && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-15 overflow-visible">
                      <g>
                        {cell.edges.map((edge, idx) => {
                          const pA = NODE_COORDS[edge.fromNode];
                          const pB = NODE_COORDS[edge.toNode];
                          return (
                            <line
                              key={idx}
                              x1={`${pA.x}%`}
                              y1={`${pA.y}%`}
                              x2={`${pB.x}%`}
                              y2={`${pB.y}%`}
                              stroke={isHighContrast ? "#000" : "#1f2229"}
                              strokeWidth="5"
                              strokeLinecap="round"
                            />
                          );
                        })}

                        {/* Active matching paths overlay */}
                        {cell.edges.map((edge, idx) => {
                          const pA = NODE_COORDS[edge.fromNode];
                          const pB = NODE_COORDS[edge.toNode];
                          
                          // Check if nodes are in reachable range
                          const isFromActive = reachableKeys.includes(`${cell.row},${cell.col},${edge.fromNode}`);
                          const isToActive = reachableKeys.includes(`${cell.row},${cell.col},${edge.toNode}`);
                          const isPathActive = isFromActive && isToActive;

                          return isPathActive ? (
                            <motion.line
                              key={`active-${idx}`}
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              x1={`${pA.x}%`}
                              y1={`${pA.y}%`}
                              x2={`${pB.x}%`}
                              y2={`${pB.y}%`}
                              stroke={isHighContrast ? "#2563eb" : "#D4AF37"}
                              strokeWidth="5"
                              strokeLinecap="round"
                              style={{ filter: isHighContrast ? undefined : 'drop-shadow(0px 0px 4px rgba(212, 175, 55, 0.6))' }}
                            />
                          ) : null;
                        })}

                        {/* Node terminals and click zones */}
                        {Array.from(new Set(cell.edges.flatMap(e => [e.fromNode, e.toNode]))).map((nodeIdVal) => {
                          const nodeId = nodeIdVal as number;
                          const coord = NODE_COORDS[nodeId];
                          const isReachable = reachableKeys.includes(`${cell.row},${cell.col},${nodeId}`);
                          const isGoal = isGoalNode(cell.row, cell.col, nodeId);
                          const isKey = isKeyNode(cell.row, cell.col, nodeId);
                          const isCurrent = playerPos.row === cell.row && playerPos.col === cell.col && playerPos.node === nodeId;

                          return (
                            <g key={`node-${nodeId}`} className="pointer-events-auto cursor-pointer">
                              {/* Large touch targets */}
                              <circle
                                cx={`${coord.x}%`}
                                cy={`${coord.y}%`}
                                r="14"
                                className="fill-transparent outline-none"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (isReachable || isCurrent) {
                                    onNodeClick(cell.row, cell.col, nodeId);
                                  }
                                }}
                              />
                              {/* Visual node dot */}
                              <circle
                                cx={`${coord.x}%`}
                                cy={`${coord.y}%`}
                                r={isCurrent ? "5" : isReachable ? "4.5" : "3.5"}
                                className={`transition-all duration-300 ${
                                  isCurrent
                                    ? 'fill-amber-400'
                                    : isReachable
                                      ? isGoal
                                        ? 'fill-[#00ffcc] ring-2 ring-emerald-400'
                                        : isKey && !hasKey
                                          ? 'fill-amber-500 ring-2 ring-amber-300 animate-bounce'
                                          : 'fill-amber-400/90 hover:fill-[#D4AF37] hover:scale-125'
                                      : 'fill-zinc-700 hover:fill-zinc-650'
                                }`}
                              />
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                  )}

                  {/* Subtitle location indicator */}
                  <div className="relative z-10 w-full text-left pointer-events-none text-right">
                    <span className="text-[9px] text-zinc-400/90 font-mono italic select-none">
                      {cell ? (state.zIndex > 0 ? "overlay" : cell.type) : "blank"}
                    </span>
                  </div>
                </div>
              );
            })
          )}

          {/* Glowing Trail Vector Graph Edges connecting OVERLAPPING stacks */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible">
            {graphEdges.map((edge, idx) => {
              if (edge.type === 'internal') return null;

              const sFrom = statesByCoord.get(`${edge.from.row},${edge.from.col}`);
              const sTo = statesByCoord.get(`${edge.to.row},${edge.to.col}`);
              if (!sFrom || !sTo) return null;

              // Compute absolute board coordinates
              const cA = NODE_COORDS[edge.from.node];
              const cB = NODE_COORDS[edge.to.node];

              let lxA = cA.x, lyA = cA.y;
              if (sFrom.flipH) lxA = 100 - lxA;
              if (sFrom.flipV) lyA = 100 - lyA;
              if (sFrom.diagonalFlip) { const t = lxA; lxA = lyA; lyA = t; }

              let lxB = cB.x, lyB = cB.y;
              if (sTo.flipH) lxB = 100 - lxB;
              if (sTo.flipV) lyB = 100 - lyB;
              if (sTo.diagonalFlip) { const t = lxB; lxB = lyB; lyB = t; }

              const xA = sFrom.pc * (cellWidth + cellSpacing) + (lxA / 100) * cellWidth;
              const yA = sFrom.pr * (cellWidth + cellSpacing) + (lyA / 100) * cellWidth;
              
              const xB = sTo.pc * (cellWidth + cellSpacing) + (lxB / 100) * cellWidth;
              const yB = sTo.pr * (cellWidth + cellSpacing) + (lyB / 100) * cellWidth;

              // Walkability of this edge
              const isFromActive = reachableKeys.includes(`${edge.from.row},${edge.from.col},${edge.from.node}`);
              const isToActive = reachableKeys.includes(`${edge.to.row},${edge.to.col},${edge.to.node}`);
              const isInterlockedAndReachable = isFromActive && isToActive;

              if (edge.type === 'overlap-contact') {
                // Return a magical spiral/spark node connecting layered points
                return (
                  <g key={`overlap-visual-${idx}`}>
                    <circle
                      cx={xA}
                      cy={yA}
                      r="12"
                      className={`fill-none ${isInterlockedAndReachable ? 'stroke-amber-400 animate-spin' : 'stroke-zinc-300'}`}
                      strokeWidth="1.5"
                      strokeDasharray="4,4"
                    />
                    <circle
                      cx={xA}
                      cy={yA}
                      r="2"
                      className={`${isInterlockedAndReachable ? 'fill-amber-500 animate-ping' : 'fill-zinc-300'}`}
                    />
                  </g>
                );
              }

              return (
                <line
                  key={`adj-link-${idx}`}
                  x1={xA}
                  y1={yA}
                  x2={xB}
                  y2={yB}
                  stroke={isInterlockedAndReachable ? (isHighContrast ? "#2563eb" : "#D4AF37") : "rgba(255,255,255,0.08)"}
                  strokeWidth="3.5"
                  strokeDasharray={edge.type === 'brought-together' ? "4 2" : "none"}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Player Character Spark */}
          <motion.div
            id="player-spark"
            className="absolute rounded-full pointer-events-none z-50 flex items-center justify-center shadow-lg"
            animate={{
              x: playerPhysicalPos.x - 12,
              y: playerPhysicalPos.y - 12,
            }}
            transition={isReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 180, damping: 20 }}
            style={{
              width: 24,
              height: 24,
              background: 'radial-gradient(circle, #fcd34d 0%, #f59e0b 60%, rgba(245, 158, 11, 0) 100%)',
              boxShadow: '0 0 16px rgba(245, 158, 11, 0.8), 0 0 32px rgba(217, 119, 6, 0.4)',
            }}
          >
            <motion.div
              animate={{ scale: [0.8, 1.2, 0.8] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-2.5 h-2.5 rounded-full bg-white shadow-sm"
            />
          </motion.div>
        </div>

        {/* Crease fold interactive markers at margins */}
        {level.allowedFolds.map((fold) => {
          const isFolded = activeFolds[fold.id];
          const isVert = fold.type === 'vertical';
          const isDiag = fold.type === 'diagonal';

          // Position border indicators
          let sx = 0, sy = 0, sw = 10, sh = 10, alignClass = "";

          const cellW = 120;
          const cellS = 12;

          if (isVert) {
            sx = fold.creaseIndex * cellW + (fold.creaseIndex - 0.5) * cellS - 2;
            sy = 0;
            sw = 8;
            sh = totalHeight;
            alignClass = "cursor-col-resize";
          } else if (fold.type === 'horizontal') {
            sx = 0;
            sy = fold.creaseIndex * cellW + (fold.creaseIndex - 0.5) * cellS - 2;
            sw = totalWidth;
            sh = 8;
            alignClass = "cursor-row-resize";
          } else if (isDiag) {
            // diagonal indicator across the top left corners
            sx = 2;
            sy = 2;
            sw = totalWidth / 2;
            sh = totalHeight / 2;
            alignClass = "cursor-crosshair";
          }

          return (
            <div
              key={`crease-marker-${fold.id}`}
              className={`absolute overflow-visible group ${alignClass}`}
              onMouseEnter={() => setHoveredFoldId(fold.id)}
              onMouseLeave={() => setHoveredFoldId(null)}
              onClick={() => {
                onToggleFold(fold.id);
                gameAudio.playFold();
              }}
              style={{
                left: sx + 32,
                top: sy + 32,
                width: isDiag ? undefined : sw,
                height: isDiag ? undefined : sh,
                zIndex: 40,
                transform: isDiag ? 'rotate(-45deg)' : undefined,
                transformOrigin: isDiag ? 'top left' : undefined,
                borderLeft: isDiag ? '3px dashed #D4AF37' : undefined,
              }}
            >
              {/* Highlight crease line dots */}
              {!isDiag && (
                <div 
                  className={`w-full h-full border-dashed transition-all duration-300 ${
                    hoveredFoldId === fold.id
                      ? 'border-[#D4AF37] scale-x-125 scale-y-125 opacity-100 ring-2 ring-amber-300/30'
                      : isFolded
                        ? 'border-emerald-500/80 opacity-60'
                        : 'border-zinc-800 opacity-40 hover:opacity-100 hover:border-zinc-600'
                  }`}
                  style={{
                    borderWidth: isVert ? '0 0 0 3px' : '3px 0 0 0',
                  }}
                />
              )}

              {/* Float floating handles for mouse click */}
              <div 
                className={`absolute pointer-events-auto rounded-full bg-[#101114] border border-white/5 shadow-md ${
                  isVert 
                    ? 'left-1/2 -translate-x-1/2 top-4' 
                    : isDiag 
                      ? 'left-1/3 top-0 -translate-y-1/2' 
                      : 'top-1/2 -translate-y-1/2 left-4'
                } p-1.5 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-[#1a1c21] group-hover:text-[#D4AF37] group-hover:border-[#D4AF37]/30 ${
                  isFolded ? 'text-emerald-400 hover:text-emerald-300' : 'text-zinc-400'
                }`}
                style={{
                  zIndex: 100,
                }}
              >
                <div className="flex flex-col items-center justify-center p-0.5">
                  <span className="text-[8px] font-mono font-black uppercase tracking-tight select-none pointer-events-none">
                    {isFolded ? "unfold" : fold.type}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
