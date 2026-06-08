/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { levelData, computePhysicalCellStates, computeGraphEdges, findReachableNodes } from './utils/levels';
import { gameAudio } from './utils/audio';
import { GameState } from './types';
import FoldCanvas from './components/FoldCanvas';
import GameUI from './components/GameUI';
import { Sparkles, Trophy, Shuffle, RotateCcw, Volume2, HelpCircle, ArrowRight, Star } from 'lucide-react';

export default function App() {
  // Init Game State
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [activeFolds, setActiveFolds] = useState<{ [foldId: string]: boolean }>({});
  
  // Handcrafted levels getter
  const currentLevel = useMemo(() => {
    return levelData.find((l) => l.id === currentLevelId) || levelData[0];
  }, [currentLevelId]);

  // Player position node
  const [playerPos, setPlayerPos] = useState({ row: 0, col: 0, node: 0 });
  const [hasKey, setHasKey] = useState(false);
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [movesCount, setMovesCount] = useState(0);
  const [timer, setTimer] = useState(0);

  // App settings/modifiers
  const [isMuted, setIsMuted] = useState(false);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [showHelper, setShowHelper] = useState(true); // show tutorial first
  const [showHint, setShowHint] = useState(false);
  const [hoveredFoldId, setHoveredFoldId] = useState<string | null>(null);

  // Vector coordinates particle background elements
  const bgParticles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 8 + 4,
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 15,
    }));
  }, []);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load and reset Level state
  const resetLevel = (lvlId = currentLevelId) => {
    const lvl = levelData.find((l) => l.id === lvlId) || levelData[0];
    setCurrentLevelId(lvlId);
    
    // reset level tracking
    setPlayerPos({
      row: lvl.startCell.row,
      col: lvl.startCell.col,
      node: lvl.startCell.node
    });
    setHasKey(false);
    setGateUnlocked(false);
    setLevelCompleted(false);
    setMovesCount(0);
    setTimer(0);
    setShowHint(false);

    // Initial folds set to false
    const initialFolds: { [foldId: string]: boolean } = {};
    lvl.allowedFolds.forEach((f) => {
      initialFolds[f.id] = false;
    });
    setActiveFolds(initialFolds);
  };

  // Reset on level change or startup
  useEffect(() => {
    resetLevel(currentLevelId);
    // Initialize Audio
    gameAudio.init();
  }, [currentLevelId]);

  // In-app stopwatch ticking
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!levelCompleted) {
      timerRef.current = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [levelCompleted, currentLevelId]);

  // Compute the folded physical cell coordinates
  const physicalStates = useMemo(() => {
    return computePhysicalCellStates(currentLevel, activeFolds);
  }, [currentLevel, activeFolds]);

  // Compute all pathways available on board under folded sheets
  const graphEdges = useMemo(() => {
    return computeGraphEdges(currentLevel, physicalStates, gateUnlocked);
  }, [currentLevel, physicalStates, gateUnlocked]);

  // List of all nodes currently reachable by player
  const reachableNodes = useMemo(() => {
    return findReachableNodes(playerPos, graphEdges);
  }, [playerPos, graphEdges]);

  // Toggle fold crease
  const toggleFold = (foldId: string) => {
    setActiveFolds((prev) => {
      const next = { ...prev };
      next[foldId] = !next[foldId];
      return next;
    });
    setMovesCount((m) => m + 1);
    gameAudio.playFold();
  };

  // Move the Spark player to a clicked node
  const handleNodeClick = (newRow: number, newCol: number, newNode: number) => {
    // verify walkability in graph
    const targetKey = `${newRow},${newCol},${newNode}`;
    const reachable = reachableNodes.includes(targetKey);

    if (reachable) {
      setPlayerPos({ row: newRow, col: newCol, node: newNode });
      setMovesCount((m) => m + 1);
      gameAudio.playStep();

      // Check Key catalyst collection
      if (currentLevel.keyCell && newRow === currentLevel.keyCell.row && newCol === currentLevel.keyCell.col && newNode === currentLevel.keyCell.node) {
        if (!hasKey) {
          setHasKey(true);
          gameAudio.playCollect();
        }
      }

      // Check unlocking Gate triggers
      if (currentLevel.gateCell && newRow === currentLevel.gateCell.row && newCol === currentLevel.gateCell.col && newNode === currentLevel.gateCell.node) {
        if (hasKey && !gateUnlocked) {
          setGateUnlocked(true);
          gameAudio.playUnlock();
        }
      }

      // Check Amulet Goal completion victory
      if (newRow === currentLevel.goalCell.row && newCol === currentLevel.goalCell.col && newNode === currentLevel.goalCell.node) {
        if (currentLevel.keyCell && !hasKey) {
          // Locked gate or requires key collection first
          return;
        }
        // VICTORY!
        setLevelCompleted(true);
        gameAudio.playVictory();
      }
    }
  };

  // Check if adjacent to a gate cell to unlock it (safety redundancy)
  useEffect(() => {
    if (hasKey && !gateUnlocked && currentLevel.gateCell) {
      // If player is physically on the gate cell, unlock
      if (playerPos.row === currentLevel.gateCell.row && playerPos.col === currentLevel.gateCell.col) {
        setGateUnlocked(true);
        gameAudio.playUnlock();
      }
    }
  }, [playerPos, hasKey, gateUnlocked, currentLevel]);

  // Settings handlers
  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    gameAudio.setMuted(nextMute);
  };

  const handleToggleHighContrast = () => setIsHighContrast(!isHighContrast);
  const handleToggleReducedMotion = () => setIsReducedMotion(!isReducedMotion);

  // Setup current Level info structure for GameState wrapper
  const gameStateWrapper: GameState = {
    currentLevelId,
    activeFolds,
    playerPos,
    hasKey,
    gateUnlocked,
    levelCompleted,
    movesCount,
    timer,
    isMuted,
    isHighContrast,
    isReducedMotion
  };

  const nextLevel = () => {
    const nextId = currentLevelId < levelData.length ? currentLevelId + 1 : 1;
    resetLevel(nextId);
  };

  return (
    <div className={`min-h-screen relative flex flex-col items-center justify-start overflow-x-hidden ${isHighContrast ? 'bg-zinc-100 text-black' : 'bg-[#0F1012] text-[#E0E0E0]'} selection:bg-[#D4AF37] selection:text-black pb-12 transition-colors duration-500`}>
      
      {/* Floating abstract geometrical background blocks */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Subtle geometric line grid overlay */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "42px 42px" }} />

        {bgParticles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0.02, x: `${p.x}vw`, y: `${p.y}vh` }}
            animate={{
              y: [`${p.y}vh`, `${(p.y + 12) % 100}vh`, `${p.y}vh`],
              rotate: [0, 180, 360],
            }}
            transition={{
              repeat: Infinity,
              duration: p.duration,
              ease: "linear",
            }}
            className="absolute rounded-lg border border-[#D4AF37]/10 bg-[#D4AF37]/5"
            style={{
              width: p.size * 3,
              height: p.size * 3,
            }}
          />
        ))}

        {/* Ambient gold/amber light streaks */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-[#D4AF37]/3 filter blur-[140px]" />
        <div className="absolute bottom-12 right-1/4 w-[400px] h-[400px] rounded-full bg-amber-500/2 filter blur-[120px]" />
      </div>

      {/* Main Core Layout */}
      <main className="relative z-10 w-full min-h-screen px-4 py-8 flex flex-col items-center justify-start">
        
        {/* Playable Canvas and handles wrapper */}
        <div className="w-full flex items-center justify-center py-4 mb-4">
          <FoldCanvas
            level={currentLevel}
            physicalStates={physicalStates}
            graphEdges={graphEdges}
            reachableKeys={reachableNodes}
            playerPos={playerPos}
            hasKey={hasKey}
            gateUnlocked={gateUnlocked}
            onNodeClick={handleNodeClick}
            activeFolds={activeFolds}
            onToggleFold={toggleFold}
            hoveredFoldId={hoveredFoldId}
            setHoveredFoldId={setHoveredFoldId}
            isHighContrast={isHighContrast}
            isReducedMotion={isReducedMotion}
          />
        </div>

        {/* Level Controls and Storyboard Card */}
        <GameUI
          levels={levelData}
          currentLevel={currentLevel}
          gameState={gameStateWrapper}
          movesCount={movesCount}
          timer={timer}
          onResetLevel={() => resetLevel()}
          onSelectLevel={(id) => resetLevel(id)}
          onToggleMute={handleToggleMute}
          onToggleHighContrast={handleToggleHighContrast}
          onToggleReducedMotion={handleToggleReducedMotion}
          showHelper={showHelper}
          setShowHelper={setShowHelper}
          showHint={showHint}
          setShowHint={setShowHint}
          activeFolds={activeFolds}
          onToggleFold={toggleFold}
        />
      </main>

      {/* MODAL: Level Cleared Breakthrough Celebration */}
      <AnimatePresence>
        {levelCompleted && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-[#0f1012] text-white rounded-3xl border border-[#D4AF37]/35 p-8 max-w-md w-full shadow-[0_0_50px_rgba(212,175,55,0.2)] relative text-center overflow-visible flex flex-col items-center justify-center"
            >
              {/* Star Particle Launcher */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full bg-[#D4AF37] flex items-center justify-center shadow-lg shadow-amber-500/10">
                <Trophy className="w-9 h-9 text-black" />
              </div>

              {/* Floating gold particles */}
              <div className="absolute -top-3 left-10 text-[#D4AF37] animate-pulse">
                <Star className="w-5 h-5 fill-[#D4AF37]" />
              </div>
              <div className="absolute -top-4 right-10 text-[#D4AF37] animate-pulse">
                <Star className="w-5 h-5 fill-[#D4AF37]" />
              </div>

              <div className="mt-8 mb-6 flex flex-col gap-1.5">
                <span className="text-xs uppercase tracking-widest font-mono text-[#D4AF37] font-bold">
                  Level Cleared!
                </span>
                <h3 className="text-2xl font-serif tracking-tight text-white/95 font-light">
                  Space Transformed
                </h3>
                <p className="text-xs font-mono text-white/40 mt-1 uppercase">
                  {currentLevel.phase}
                </p>
              </div>

              {/* Stats Card details */}
              <div className="grid grid-cols-2 gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4 w-full mb-6">
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono text-[#D4AF37] uppercase font-bold">Moves Built</span>
                  <span className="text-xl font-mono text-white font-extrabold">{movesCount}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono text-[#D4AF37] uppercase font-bold">Solution Time</span>
                  <span className="text-xl font-mono text-white font-extrabold">
                    {Math.floor(timer / 60)}:{(timer % 60) < 10 ? '0' : ''}{timer % 60}
                  </span>
                </div>
              </div>

              <p className="text-sm text-white/60 italic mb-6 leading-relaxed px-2">
                "Distances collapse, unreachable goals draw near, and reality bends under elegant folds."
              </p>

              {/* Next Level button */}
              <button
                onClick={nextLevel}
                className="w-full py-4 bg-[#D4AF37] hover:opacity-90 text-black rounded-xl text-xs font-mono font-bold tracking-widest shadow-md shadow-[#D4AF37]/10 hover:scale-[1.02] active:scale-[0.98] transition-all uppercase flex items-center justify-center gap-2"
              >
                Assemble Next Fold
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
