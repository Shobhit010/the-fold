/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Level, GameState } from '../types';
import { 
  Compass, 
  HelpCircle, 
  Volume2, 
  VolumeX, 
  Eye, 
  Sparkles, 
  RotateCcw, 
  ChevronRight, 
  Compass as CompassIcon,
  ListFilter,
  Flame,
  ArrowRight
} from 'lucide-react';
import { gameAudio } from '../utils/audio';

interface GameUIProps {
  levels: Level[];
  currentLevel: Level;
  gameState: GameState;
  movesCount: number;
  timer: number;
  onResetLevel: () => void;
  onSelectLevel: (levelId: number) => void;
  onToggleMute: () => void;
  onToggleHighContrast: () => void;
  onToggleReducedMotion: () => void;
  showHelper: boolean;
  setShowHelper: (show: boolean) => void;
  showHint: boolean;
  setShowHint: (show: boolean) => void;
  activeFolds: { [foldId: string]: boolean };
  onToggleFold: (foldId: string) => void;
}

export default function GameUI({
  levels,
  currentLevel,
  gameState,
  movesCount,
  timer,
  onResetLevel,
  onSelectLevel,
  onToggleMute,
  onToggleHighContrast,
  onToggleReducedMotion,
  showHelper,
  setShowHelper,
  showHint,
  setShowHint,
  activeFolds,
  onToggleFold,
}: GameUIProps) {

  // Format stopwatch counter
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative select-none">
      
      {/* LEFT COLUMN: Stage, Info Editorial, & Instructions (cols: 4) */}
      <div className="lg:col-span-4 flex flex-col gap-6 justify-between lg:sticky lg:top-8 h-auto">
        <div className="flex flex-col gap-5 bg-[#0a0a0b]/90 border border-white/5 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border border-[#D4AF37] flex items-center justify-center rotate-45">
              <div className="w-4 h-4 bg-[#D4AF37]/20"></div>
            </div>
            <div>
              <h1 className="text-md font-light tracking-[0.3em] uppercase text-white">The Fold</h1>
              <p className="text-[9px] text-[#D4AF37]/80 tracking-[0.1em] mt-0.5 uppercase">Topological Spatial System</p>
            </div>
            <span className="text-[9px] bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 font-mono font-bold px-1.5 py-0.5 rounded ml-auto">
              v1.0.2
            </span>
          </div>

          {/* Level Details Editorial */}
          <div className="flex flex-col gap-1 border-t border-white/5 pt-4">
            <div className="text-[10px] uppercase tracking-widest font-mono text-[#D4AF37] font-semibold italic">
              {currentLevel.phase}
            </div>
            <h2 className="text-xl font-serif font-light tracking-tight text-white/90">
              {currentLevel.name}
            </h2>
            <p className="text-xs font-sans tracking-wide text-white/60 leading-relaxed mt-2 select-none">
              {currentLevel.description}
            </p>
          </div>

          {/* Statistics Block */}
          <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-4">
            <div className="bg-white/[0.02] border border-white/5 rounded-lg p-2.5 flex flex-col gap-0.5">
              <span className="text-[9px] font-mono font-bold text-white/40 uppercase">Moves</span>
              <span className="text-sm font-mono text-white font-extrabold">{movesCount}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/5 rounded-lg p-2.5 flex flex-col gap-0.5">
              <span className="text-[9px] font-mono font-bold text-white/40 uppercase">Timer</span>
              <span className="text-sm font-mono text-white font-extrabold">{formatTime(timer)}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/5 rounded-lg p-2.5 flex flex-col gap-0.5">
              <span className="text-[9px] font-mono font-bold text-[#D4AF37] uppercase">Stability</span>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">
                98.4%
              </span>
            </div>
          </div>

          {/* Control Options (Hint, Reset, Help) */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button
               onClick={onResetLevel}
               className="flex items-center justify-center gap-1.5 px-3 py-2 border border-white/10 hover:border-[#D4AF37]/35 rounded-lg text-xs font-mono font-medium text-white/80 bg-[#16171a] hover:bg-white/5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Creases
            </button>
            <button
              onClick={() => setShowHint(!showHint)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 border rounded-lg text-xs font-mono font-medium transition-all ${
                showHint 
                  ? 'border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#D4AF37]' 
                  : 'border-white/10 hover:border-[#D4AF37]/35 bg-[#16171a] hover:bg-white/5 text-white/80'
              }`}
            >
              <CompassIcon className="w-3.5 h-3.5" />
              {showHint ? "Hide Hint" : "Need Hint?"}
            </button>
          </div>

          {/* Smooth Hint Reveal Panel */}
          <AnimatePresence>
            {showHint && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-white/[0.02] border border-[#D4AF37]/20 rounded-xl p-3 text-xs italic text-stone-200 leading-relaxed">
                  <strong>Advice:</strong> {currentLevel.hint}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive Tutorial Trigger Indicator */}
          <button
            onClick={() => setShowHelper(true)}
            className="flex items-center justify-center gap-1.5 py-1.5 w-full bg-[#D4AF37] hover:opacity-95 text-black rounded-lg text-xs font-mono font-bold tracking-wider transition-all uppercase"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Open Origami Instructions
          </button>
        </div>

        {/* Global Toolbar Options */}
        <div className="bg-[#0a0a0b]/40 border border-white/5 rounded-xl p-3 flex items-center justify-between gap-1">
          <button 
            onClick={onToggleMute}
            className={`p-1.5 rounded-lg border transition-all ${gameState.isMuted ? 'border-red-500/20 bg-red-950/20 text-red-300' : 'border-white/10 bg-transparent hover:bg-white/5 text-white/80'}`}
            title="Toggle Synthesizer Mute"
          >
            {gameState.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button 
            onClick={onToggleHighContrast}
            className={`px-2.5 py-1.5 text-[10px] font-mono font-bold uppercase rounded-lg border transition-all ${gameState.isHighContrast ? 'bg-zinc-800 text-white border-zinc-900' : 'bg-transparent hover:bg-white/5 border-white/10 text-white/80'}`}
            title="Toggle High Contrast Mode"
          >
            {gameState.isHighContrast ? "Contrast: high" : "Contrast: low"}
          </button>
          <button 
            onClick={onToggleReducedMotion}
            className={`px-2.5 py-1.5 text-[10px] font-mono font-bold uppercase rounded-lg border transition-all ${gameState.isReducedMotion ? 'bg-zinc-800 text-white border-zinc-900' : 'bg-transparent hover:bg-white/5 border-white/10 text-white/80'}`}
            title="Toggle Motion Reduction"
          >
            {gameState.isReducedMotion ? "No Animation" : "Animate"}
          </button>
        </div>
      </div>

      {/* CENTER & RIGHT COLUMN: The Board Grid fold workspace (cols: 8) */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Level List Top Drawer */}
        <div className="bg-[#0a0a0b]/90 border border-white/5 rounded-2xl p-4 shadow-2xl">
          <div className="flex items-center gap-2 mb-3 text-xs uppercase tracking-wider font-mono text-[#D4AF37] font-bold select-none">
            <ListFilter className="w-3.5 h-3.5 text-[#D4AF37]" />
            Handcrafted Levels Map
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {levels.map((lvl) => {
              const isCurrent = lvl.id === currentLevel.id;
              const isCompleted = lvl.id < currentLevel.id;

              return (
                <button
                  key={lvl.id}
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl text-center border transition-all ${
                    isCurrent
                      ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-white ring-2 ring-[#D4AF37]/35 shadow-[0_0_15px_rgba(212,175,55,0.15)] animate-pulse'
                      : isCompleted
                        ? 'border-emerald-500/25 bg-emerald-950/20 text-emerald-400'
                        : 'border-white/5 bg-[#16171a] text-white/50 hover:text-white hover:border-[#D4AF37]/25'
                  }`}
                >
                  <span className="text-[10px] font-mono text-[#D4AF37] font-extrabold uppercase">Lvl {lvl.id}</span>
                  <span className="text-xs font-sans font-medium truncate w-full tracking-tight">{lvl.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Fold Action Panel right below board */}
        <div className="bg-[#0a0a0b]/90 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 shadow-xl">
          <div className="text-[10px] uppercase font-mono tracking-widest font-black text-[#D4AF37] flex items-center gap-1.5 select-none">
            <Flame className="w-3.5 h-3.5 text-[#D4AF37] animate-pulse" />
            Crease Activation Interface
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {currentLevel.allowedFolds.map((fold) => {
              const isFolded = activeFolds[fold.id];

              return (
                <button
                  key={fold.id}
                  onClick={() => {
                    onToggleFold(fold.id);
                    gameAudio.playFold();
                  }}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-mono font-bold tracking-tight transition-all flex items-center gap-2 ${
                    isFolded
                      ? 'bg-emerald-950/40 border-emerald-500/35 text-emerald-300 ring-2 ring-emerald-500/10 shadow-inner'
                      : 'bg-[#16171a] border-white/10 text-white/80 hover:border-[#D4AF37]/30 hover:bg-white/5 shadow-md animate-none'
                  }`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full ${isFolded ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-700'}`} />
                  {isFolded ? `UNFOLD (${fold.name.split(' ')[0]})` : `FOLD (${fold.name.split(' ')[0]})`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MODAL: Pure papercraft instructions overlay */}
      <AnimatePresence>
        {showHelper && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-[#0F1012]/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#0f1012] text-white rounded-2xl border border-white/10 p-6 max-w-md shadow-2xl relative"
            >
              <h3 className="text-xl font-serif tracking-wide text-white/95 font-semibold mb-4">
                The Origami Folding Manifesto
              </h3>
              <p className="text-xs font-sans text-white/60 leading-relaxed mb-4 select-none">
                In <strong className="text-white font-semibold">The Fold</strong>, reality is drawn on sheets of pre-creased parchment.
                You are a glowing orb of light trapped on this paper grid.
              </p>
              
              <ul className="flex flex-col gap-3 text-xs text-white/80 mb-6">
                <li className="flex gap-2.5">
                  <span className="font-mono text-[#D4AF37] font-semibold">01.</span>
                  <div>
                    <strong className="text-white font-medium">Crease Lines:</strong> Notice dotted divider lines on the map. You can toggle them via bottom keys or clicking handles on the edges!
                  </div>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-[#D4AF37] font-semibold">02.</span>
                  <div>
                    <strong className="text-white font-medium">Overlapping Contact:</strong> When folding causes cells to stack, pathways that meet at identical coordinates form physical tunnels across rows, instantly teleporting you!
                  </div>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-[#D4AF37] font-semibold">03.</span>
                  <div>
                    <strong className="text-white font-medium">Walkability flow:</strong> Click highlighted glowing node points inside cell spaces to glide along the network.
                  </div>
                </li>
              </ul>

              <button
                onClick={() => setShowHelper(false)}
                className="w-full py-4 bg-[#D4AF37] hover:opacity-90 text-black text-xs font-mono font-bold rounded-xl tracking-wider transition-all uppercase"
              >
                Close Instructions & Fold Space
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
